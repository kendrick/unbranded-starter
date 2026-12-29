import type { Config, InlineFlags } from '../config/load';
import type { Pm } from '../detect/pm';
import type { CopyResult, FilePlan, PlanOutcome } from '../fs/copy';
import type { WriteAndInstallResult } from '../install/run';
import type { Catalog } from '../manifest/catalog';
import type { AnyUnit, UnitOption } from '../manifest/types';
import type { StateUnit, TrackedWrite } from '../state/state';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, posix, relative, sep } from 'node:path';
import { cancel, confirm, intro, isCancel, log, note, outro, select } from '@clack/prompts';
import {
	parsePmFlag,
	peekUnitsDir,
	readConfigFile,
	resolveConfig,
	validate as validateConfig,
} from '../config/load';
import { loadPreset, presetNames } from '../config/presets';
import { buildRecipe, serializeRecipe } from '../config/recipe';
import { detectInstalledUnits } from '../detect/installed';
import { detectPm } from '../detect/pm';
import { detectTarget } from '../detect/target';
import { copyFileOp, formatUnparseableSkip, planFileOp, renderPlanDiff } from '../fs/copy';
import { createJournal, formatRollbackReport, rollbackJournal } from '../fs/journal';
import { collectDepCollisions } from '../fs/merge-json';
import { formatInstallFailure, formatKeepLine, resolveInstallFailure } from '../install/failure';
import { isDirtyGitTree, maybeInitGit } from '../install/git';
import { runPostInstalls } from '../install/post';
import { writeAndInstall } from '../install/run';
import { loadCatalog } from '../manifest/catalog';
import { detectEslintFlavor } from '../manifest/eslint-config';
import { IMPLIES_ONE_OF, LINE_OPTIONS } from '../manifest/index';
import { applyLintStaged } from '../manifest/lint-staged';
import { applyGitignore, withTrackedGitignore } from '../manifest/gitignore';
import { applyVscodeSettings } from '../manifest/vscode-settings';
import {
	allowedValues,
	constrain,
	findCouplingViolation,
	heldPins,
	legacyTsFlavor,
	resolveLine,
	specsToWrite,
} from '../manifest/option-lines';
import { applyUnitOptions } from '../manifest/options';
import { exclusionAgainstTracked, resolveSelection } from '../manifest/resolve';
import { unitPicker } from '../prompts/unit-picker/prompt';
import {
	malformedStateMessage,
	readStateFile,
	unsupportedStateMessage,
	writeStateFile,
} from '../state/state';
import { cancelAndExit, CancelledError } from '../util/cancel';
import { EXIT_ERROR } from '../util/exit-codes';
import { declaredSpecs, readPackageJson } from '../util/package-json';
import { PKG_ROOT } from '../util/paths';

export interface RunInitOpts {
	configPath?: string;
	// From the `--latest` flag. Overrides the recipe's `versions` field.
	latest?: boolean;
	// Inline flags for a non-interactive run without a recipe file. When both a
	// recipe and inline flags are present, inline wins per field.
	inline?: InlineFlags;
	// `--dry-run`: resolve and report what each FileOp would do, then stop
	// before any write or install. `--diff` widens the report with the unified
	// patch for every file that would change.
	dryRun?: boolean;
	diff?: boolean;
	// `--target <dir>`: scaffold against this directory instead of the cwd,
	// already resolved to an absolute path in cli.ts. Relative `--config` paths
	// still resolve against the invocation cwd, since loadConfig runs before this
	// is threaded into detection and no process.chdir happens.
	targetDir?: string;
	// `--force`: skip the dirty-tree guard. Rides its own channel (like --latest)
	// rather than InlineFlags; a recipe's `force` field is the config-mode twin.
	force?: boolean;
	// Open the interactive picker with these units already checked (doctor --fix).
	// Only the picker path reads it; non-interactive runs carry their selection in
	// config.units and never see a picker to seed.
	preselect?: string[];
	// `--preset <name>`: a shipped recipe as the file config, with --units turning
	// additive. Mutually exclusive with configPath; cli.ts enforces that.
	preset?: string;
	// `--units-dir <dir>`: load local unit definitions from here, already resolved
	// against the invocation cwd in cli.ts. Beats a recipe's own `unitsDir`, which
	// resolves against the recipe instead.
	unitsDir?: string;
}

export interface RunInitResult {
	// False only when the apply itself failed (the install errored). A user saying
	// "no" at a prompt or an empty selection is a clean stop, not a failure —
	// doctor --fix maps this flag to its exit code, and a declined prompt exiting 1
	// would read as a broken repair.
	ok: boolean;
}

// The --dry-run --json envelope: what a run WOULD do, as data. Bumped when the
// shape changes in a way a consumer can't tolerate, like every other surface.
export const PLAN_SCHEMA = 1;

// A built-in's `src` paths resolve against the package root; a local unit's resolve
// against its own directory. Every copy and plan call goes through here so a unit
// can never be rendered from the wrong root — the failure that would cause is a
// file silently missing rather than an error, since a nonexistent src just doesn't copy.
function templateRoot(catalog: Catalog, id: string): string {
	return catalog.templateRoots.get(id) ?? PKG_ROOT;
}

// A dir source is recorded relative to the project, not as the absolute path this
// run happened to resolve. The state file gets committed and read on other people's
// machines, where an absolute path from someone's laptop names nothing.
function stateUnitsFor(catalog: Catalog, ids: string[], targetDir: string): StateUnit[] {
	return ids.map((id) => {
		const source = catalog.sources.get(id) ?? { kind: 'builtin' as const };
		if (source.kind !== 'dir') return { id, source };
		const rel = relative(targetDir, source.path).split(sep).join(posix.sep);
		// A bare directory name reads as ambiguous next to a unit id, so keep the
		// leading ./ that a user would have typed.
		return { id, source: { kind: 'dir' as const, path: rel.startsWith('.') ? rel : `./${rel}` } };
	});
}

// Invalid definitions don't stop a run: a units directory is a working area, and a
// half-written unit in it shouldn't block the seventeen that are fine. It does have to
// be said out loud, though, or the user reads the shorter picker as the whole story.
function catalogNotices(catalog: Catalog): string[] {
	return [
		...catalog.warnings,
		...catalog.skipped.map((skip) => {
			const detail = skip.issues
				.map((i) => `${i.path}: expected ${i.expected}, got ${i.got}`)
				.join('; ');
			return `Skipped ${skip.path}${skip.id ? ` (${skip.id})` : ''} — ${detail}`;
		}),
	];
}

function dirList(dir: string | undefined): string[] {
	return dir === undefined ? [] : [dir];
}

// A units directory forces a two-phase load: a recipe can name the very directory
// that supplies the ids validation is about to check, so the document gets read,
// the catalog assembled from whatever it names, and only then is the config held to
// it. The flag beats the recipe field, the same way every other flag does.
function openCatalog(opts: { configPath?: string; preset?: string; unitsDir?: string }): {
	catalog: Catalog;
	fileConfig: Config | null;
} {
	if (opts.configPath) {
		const { raw, dir } = readConfigFile(opts.configPath);
		const catalog = loadCatalog({ unitsDirs: dirList(opts.unitsDir ?? peekUnitsDir(raw, dir)) });
		return {
			catalog,
			fileConfig: validateConfig(raw, catalog.ids, catalog.optionSchema, { configDir: dir }),
		};
	}

	// Shipped presets only ever name built-ins, so there's no second place a units
	// directory could come from here.
	const catalog = loadCatalog({ unitsDirs: dirList(opts.unitsDir) });
	return {
		catalog,
		fileConfig: opts.preset
			? loadPreset(opts.preset, catalog.ids, catalog.optionSchema).config
			: null,
	};
}

// Refusing here, ahead of the first write, matters because writeStateFile throws on
// a newer-schema or malformed envelope only after files are written and the install
// has run, which strands a half-applied scaffold. Refusing early also leaves a malformed
// file and its baselines untouched.
function readTracked(
	dir: string,
):
	| { ids: string[]; options: Record<string, string>; unsupported?: undefined }
	| { unsupported: string } {
	const read = readStateFile(dir);
	if (read.kind === 'unsupported') return { unsupported: unsupportedStateMessage(read.schema) };
	if (read.kind === 'malformed') return { unsupported: malformedStateMessage() };
	if (read.kind !== 'ok') return { ids: [], options: {} };
	return { ids: read.state.units.map((u) => u.id), options: read.state.options ?? {} };
}

// The picker hands back a value for every option in the catalog, and a recipe or
// preset can name one for a unit it never installs. Neither is a choice, and once
// recorded, a later run would read it ahead of the project's declared line (#193).
// A tracked unit the run doesn't re-resolve counts as unowned too: its pins aren't
// rewritten, so recording a new value would leave state disagreeing with
// package.json. Its earlier value survives through writeStateFile's merge.
function ownedOptions(
	selections: Record<string, string> | undefined,
	owners: readonly AnyUnit[],
): Record<string, string> {
	const keys = new Set(owners.flatMap((u) => (u.options ?? []).map((o) => o.key)));
	return Object.fromEntries(Object.entries(selections ?? {}).filter(([key]) => keys.has(key)));
}

// Only a value the run named can break a coupling, since a defaulted one was
// already constrained. Checked before the first write so a refused run leaves
// the target untouched.
function couplingViolationMessage(
	selections: Record<string, string>,
	selectedIds: ReadonlySet<string>,
	selectedUnits: AnyUnit[],
): string | undefined {
	const violation = findCouplingViolation(selections, selectedIds);
	if (!violation) return undefined;
	const unit = selectedUnits.find((u) => u.options?.some((o) => o.key === violation.key));
	return `${unit?.id ?? violation.key}:${violation.value} can't be combined with ${violation.when}: ${violation.reason}.`;
}

// The machine half of --dry-run. Deliberately a separate path from runInit:
// that flow narrates through clack from its first line, and one stray chrome
// line on stdout breaks a JSON consumer. Requires a selection (--units or
// --config) because there is no picker to drive without a TTY story.
export async function runPlanJson(opts: {
	configPath?: string;
	inline?: InlineFlags;
	targetDir?: string;
	preset?: string;
	unitsDir?: string;
	latest?: boolean;
}): Promise<number> {
	const inline = opts.inline ?? {};
	const pmFlag = inline.pm === undefined ? undefined : parsePmFlag(inline.pm);

	const { catalog, fileConfig } = openCatalog(opts);
	// Skipped units go to stderr here rather than through clack: this path's stdout
	// is a JSON document, and one stray line of chrome breaks the consumer parsing it.
	for (const notice of catalogNotices(catalog)) process.stderr.write(`${notice}\n`);

	const known = catalog.ids;
	const optionSchema = catalog.optionSchema;
	const config =
		fileConfig !== null || inline.units !== undefined
			? resolveConfig(fileConfig, inline, known, optionSchema, {
					unitsMode: opts.preset ? 'additive' : 'override',
					...(opts.unitsDir !== undefined ? { unitsDir: opts.unitsDir } : {}),
				})
			: null;
	if (!config) {
		process.stderr.write(
			'--dry-run --json needs a selection: pass --units <ids>, --config <file>, or --preset <name>.\n',
		);
		return 1;
	}

	const target = await detectTarget({
		nonInteractive: true,
		...(config.projectName !== undefined ? { projectName: config.projectName } : {}),
		...(opts.targetDir !== undefined ? { cwd: opts.targetDir } : {}),
	});
	// Mirrors runInit's override expression exactly so the two dry-run flavors
	// can't drift: an explicit --pm wins (even `--pm null`, hence no `??`), then
	// the recipe's pm, then detection.
	const pmOverrideValue = pmFlag !== undefined ? pmFlag : fileConfig?.pm;
	const pm = await detectPm(target.dir, {
		...(pmOverrideValue !== undefined ? { override: pmOverrideValue } : {}),
		mode: target.mode,
		// No picker to fall back on here, since a selection is required.
		nonInteractive: true,
	});

	// Read before resolving: a tracked lint unit satisfies a slot without joining
	// the plan, so a project already on core-eslint isn't handed core-oxlint.
	const tracked = readTracked(target.dir);
	if (tracked.unsupported !== undefined) {
		process.stderr.write(`${tracked.unsupported}\n`);
		return EXIT_ERROR;
	}

	const resolution = resolveSelection(config.units, catalog.units, IMPLIES_ONE_OF, tracked.ids);
	if (resolution.kind === 'missing-required') {
		process.stderr.write(
			`${resolution.unit} requires ${resolution.needs.join(', ')}, which weren't selected.\n`,
		);
		return 1;
	}
	if (resolution.kind === 'conflict') {
		process.stderr.write(
			`${resolution.pair[0]} and ${resolution.pair[1]} can't both be selected.\n`,
		);
		return 1;
	}

	const byId = new Map<string, AnyUnit>(catalog.units.map((u) => [u.id, u]));
	const clash = exclusionAgainstTracked(resolution.ids, tracked.ids, catalog.units);
	if (clash) {
		process.stderr.write(
			`${clash.selected} and ${clash.tracked} can't both be selected (${clash.tracked} is already installed here).\n`,
		);
		return EXIT_ERROR;
	}

	const selectedUnits = resolution.ids
		.map((id) => byId.get(id))
		.filter((u): u is AnyUnit => u !== undefined);
	const selectedIds = new Set([...resolution.ids, ...tracked.ids]);
	const optionSelections = await resolveUnitOptions(
		selectedUnits,
		ownedOptions(config.options, selectedUnits),
		false,
		{
			targetDir: target.dir,
			selected: selectedIds,
			tracked: new Set(tracked.ids),
			recorded: tracked.options,
		},
	);
	const violation = couplingViolationMessage(optionSelections, selectedIds, selectedUnits);
	if (violation) {
		process.stderr.write(`${violation}\n`);
		return 1;
	}
	const units = withTrackedGitignore(selectedUnits, tracked.ids, catalog.units).map((unit) =>
		applyGitignore(
			applyVscodeSettings(
				applyLintStaged(applyUnitOptions(unit, optionSelections), selectedIds),
				selectedIds,
			),
			selectedIds,
			catalog.units,
		),
	);

	// Same precedence as runInit (flag, then recipe).
	const latest = opts.latest === true || config.versions === 'latest';
	const written = specsToWrite(units, heldPins(selectedUnits, optionSelections), latest);
	const sections = {
		dependencies: mergedPins(written, 'dependencies'),
		devDependencies: mergedPins(written, 'devDependencies'),
	};

	// Mirrors writeAndInstall's collision policy (src/install/run.ts), or the
	// envelope reports pins the run never writes. --latest overwrites every
	// collision, so skip can't apply with it. A malformed package.json still
	// reports manifest pins here, though a real run aborts on the parse error.
	if (config.onConflict === 'skip' && !latest) {
		const read = readPackageJson(target.dir);
		if (read.kind === 'ok') {
			for (const c of collectDepCollisions(read.pkg, written))
				sections[c.section][c.name] = c.existing;
		}
	}

	const projectName = target.mode === 'new' ? basename(target.dir) : undefined;
	const plans = units.flatMap((unit) =>
		unit.files.map((file) =>
			planFileOp(file, {
				pkgRoot: templateRoot(catalog, unit.id),
				targetDir: target.dir,
				...(projectName !== undefined ? { projectName } : {}),
			}),
		),
	);

	process.stdout.write(
		`${JSON.stringify(
			{
				schema: PLAN_SCHEMA,
				target: { dir: target.dir, mode: target.mode },
				pm,
				units: [...resolution.ids].sort(),
				auto: [...resolution.auto].sort(),
				// Merged pins, so a consumer can see which TypeScript line (#158) a run
				// would write before anything is written.
				...sections,
				// rel is native; the envelope speaks posix like every other surface.
				files: plans.map((p) => ({ path: p.rel.split(sep).join('/'), action: p.outcome })),
			},
			null,
			2,
		)}\n`,
	);
	return 0;
}

function mergedPins(
	units: AnyUnit[],
	field: 'dependencies' | 'devDependencies',
): Record<string, string> {
	const merged: Record<string, string> = {};
	for (const u of units) Object.assign(merged, u[field] ?? {});
	return Object.fromEntries(
		Object.keys(merged)
			.sort()
			.map((k) => [k, merged[k] as string]),
	);
}

export async function runInit(opts: RunInitOpts = {}): Promise<RunInitResult> {
	const inline = opts.inline ?? {};

	// --yes means "don't prompt, just apply". With no selection there's nothing
	// to apply and no prompt is allowed to fill the gap, so fail before any IO.
	if (inline.yes && inline.units === undefined && !opts.configPath && !opts.preset) {
		throw new Error(
			'`--yes` needs `--units <ids>` to know what to install, or point at a recipe with `--config <file>` or `--preset <name>`.',
		);
	}

	// Validate --pm up front so a bad value fails fast in every mode, not only
	// once a full config gets assembled. Parsing narrows the raw flag string
	// (`"null"` included) to `Pm | null` so it can feed detectPm's override below.
	let pmOverride: Pm | null | undefined;
	if (inline.pm !== undefined) {
		pmOverride = parsePmFlag(inline.pm);
	}

	// Fail fast, like --pm. On a picker run the flag never reaches
	// resolveConfig's validate(), so a typo would otherwise go unnoticed.
	let postInstallAnswer: 'all' | 'none' | undefined;
	if (inline.postInstall !== undefined) {
		if (inline.postInstall !== 'all' && inline.postInstall !== 'none') {
			throw new Error('`--post-install` must be "all" or "none".');
		}
		postInstallAnswer = inline.postInstall;
	}

	// Loading config first means we fail with a clear error before prompting,
	// rather than mid-flow after the user already started picking things. The
	// catalog comes with it, since a recipe may be what names the units directory.
	const { catalog, fileConfig } = openCatalog(opts);
	const known = catalog.ids;
	// The option surface (lint flavors, the TS line) so a recipe's `options` map
	// and the `--units id:value` inline syntax validate against the manifest.
	const optionSchema = catalog.optionSchema;

	// A merged config drives every non-interactive path: a recipe file, a shipped
	// preset, inline --units, or --yes. A bare interactive run leaves it null.
	const nonInteractive = fileConfig !== null || inline.units !== undefined || Boolean(inline.yes);
	const config = nonInteractive
		? resolveConfig(fileConfig, inline, known, optionSchema, {
				unitsMode: opts.preset ? 'additive' : 'override',
				...(opts.unitsDir !== undefined ? { unitsDir: opts.unitsDir } : {}),
			})
		: null;

	// The flag wins over the recipe field, so `--config r.json --latest` works.
	const latest = opts.latest || config?.versions === 'latest';

	// Supplying a recipe or passing --yes is the opt-in, so skip the Apply
	// confirm. Inline --units on its own still gets it, which keeps a flag typo
	// catchable before anything is written.
	const skipApply = Boolean(opts.configPath) || Boolean(opts.preset) || Boolean(inline.yes);

	intro(config ? 'unbranded (non-interactive)' : 'unbranded');

	for (const notice of catalogNotices(catalog)) log.warn(notice);

	const target = await detectTarget({
		nonInteractive,
		...(config?.projectName !== undefined ? { projectName: config.projectName } : {}),
		...(opts.targetDir !== undefined ? { cwd: opts.targetDir } : {}),
	});
	log.info(`Target: ${target.dir} (${target.mode})`);

	// On a clean tree `git checkout .` is a full undo of everything this run
	// writes — the safety net augment users lean on. A dirty tree has no such
	// net, so warn before the first write, never after. Only augment mode has a
	// pre-existing repo; new mode's dir isn't a repo yet. --force (or a recipe
	// `force`) opts out. Non-interactive runs (skipApply) only warn so CI can't
	// hang on a prompt; interactive runs confirm, and a cancel exits 130.
	const forced = Boolean(opts.force) || Boolean(config?.force);
	if (!forced && target.mode === 'augment' && (await isDirtyGitTree(target.dir))) {
		log.warn(
			'Uncommitted changes in the git working tree — a clean tree is your undo button (`git checkout .`) if this scaffold goes sideways.',
		);
		if (!skipApply) {
			const proceed = await confirm({
				message: 'Write into a dirty tree anyway?',
				initialValue: false,
			});
			if (isCancel(proceed)) return cancelAndExit();
			if (!proceed) {
				cancel('Cancelled.');
				return { ok: true };
			}
		}
	}

	// --pm rides the existing detectPm override channel, so it skips the PM
	// prompt in interactive runs too, not just config mode. Inline --pm wins
	// over the recipe's pm, even as `--pm null`, which is why this isn't `??`.
	// When neither is set the override is undefined and detection runs as before.
	const pmOverrideValue = pmOverride !== undefined ? pmOverride : fileConfig?.pm;
	const pm = await detectPm(target.dir, {
		...(pmOverrideValue !== undefined ? { override: pmOverrideValue } : {}),
		mode: target.mode,
		nonInteractive,
	});
	log.info(
		pm
			? `Package manager: ${pm}`
			: target.mode === 'new'
				? 'No package.json — files will be written; install will be skipped.'
				: 'Package manager: none — files will be written; install will be skipped.',
	);

	// Badge already-installed units, but only in an interactive augment run: a new
	// project has nothing pre-existing to badge, and non-interactive paths never
	// prompt, so detecting there would be wasted work that changes no output.
	const installed =
		config === null && target.mode === 'augment'
			? detectInstalledUnits({ cwd: target.dir, units: catalog.units })
			: new Set<string>();

	// The interactive picker returns chosen flavors alongside the ids, so cycling a
	// flavor inline (←/→) stands in for the old follow-up select prompt. A recipe run
	// skips the picker entirely and takes its selection from config.
	let selection: string[];
	let pickerFlavors: Record<string, string> = {};
	if (config) {
		selection = config.units;
	} else {
		// "Start from a preset?" seeds the picker, it never bypasses it: the units
		// land preselected and editable, so a preset is a head start rather than a
		// commitment. Skipped when a caller (doctor --fix) already brought a seed.
		let initialSelected = opts.preselect;
		let presetFlavors: Record<string, string> = {};
		if (initialSelected === undefined) {
			const fromPreset = await select<string>({
				message: 'Start from a preset?',
				options: [
					{ value: '', label: 'Start empty' },
					...presetNames().map((name) => {
						const preset = loadPreset(name, known, optionSchema);
						return { value: name, label: name, hint: `${preset.config.units.length} units` };
					}),
				],
				initialValue: '',
			});
			if (isCancel(fromPreset)) return cancelAndExit();
			if (fromPreset !== '') {
				const preset = loadPreset(fromPreset, known, optionSchema);
				initialSelected = preset.config.units;
				presetFlavors = preset.config.options ?? {};
			}
		}

		// An unreadable state file fails the run right after the picker; until then
		// it just contributes no tracked ids and no recorded line.
		const early = readTracked(target.dir);
		const trackedIds = new Set(early.unsupported === undefined ? early.ids : []);
		const picked = await unitPicker({
			message: 'What do you want to install?',
			units: catalog.units,
			installed,
			// Couplings count tracked ids, the same set runInit checks. `installed` can
			// be a filesystem probe, which runInit never counts.
			tracked: trackedIds,
			// A preset's recorded flavor beats the environment sniff: choosing
			// next-app should open the picker on the next flavor.
			initialFlavors: {
				...pickerInitialFlavors(catalog.units, {
					targetDir: target.dir,
					// Tracked ids only. The picker bends the seed against the preselection
					// itself, so it can remember the replaced value and restore it when
					// the user deselects whatever forced the bend.
					selected: trackedIds,
					tracked: trackedIds,
					recorded: early.unsupported === undefined ? early.options : {},
				}),
				...presetFlavors,
			},
			...(initialSelected !== undefined ? { initialSelected } : {}),
		});
		if (isCancel(picked)) return cancelAndExit();
		selection = picked.ids;
		pickerFlavors = picked.flavors;
	}
	if (selection.length === 0) {
		outro('Nothing selected.');
		return { ok: true };
	}

	// Read before resolving; see runPlanJson.
	const tracked = readTracked(target.dir);
	if (tracked.unsupported !== undefined) {
		log.error(tracked.unsupported);
		process.exit(EXIT_ERROR);
	}

	const resolution = resolveSelection(selection, catalog.units, IMPLIES_ONE_OF, tracked.ids);
	if (resolution.kind === 'missing-required') {
		log.error(
			`${resolution.unit} requires ${resolution.needs.join(', ')}, which weren't selected.`,
		);
		process.exit(1);
	}
	if (resolution.kind === 'conflict') {
		log.error(`${resolution.pair[0]} and ${resolution.pair[1]} can't both be selected.`);
		process.exit(1);
	}

	const byId = new Map<string, AnyUnit>(catalog.units.map((u) => [u.id, u]));
	const clash = exclusionAgainstTracked(resolution.ids, tracked.ids, catalog.units);
	if (clash) {
		log.error(
			`${clash.selected} and ${clash.tracked} can't both be selected (${clash.tracked} is already installed here).`,
		);
		process.exit(EXIT_ERROR);
	}

	const selectedUnits = resolution.ids
		.map((id) => byId.get(id))
		.filter((u): u is AnyUnit => u !== undefined);

	// Resolve each selected unit's options (lint flavors, the TS line) to a concrete
	// value, then bake them in. Precedence: a recipe/inline value wins, then the
	// flavor cycled in the picker, then optionDefault (for a line option: recorded,
	// then declared, then the option default, bent by any coupling). The picker seeds
	// every option, so the select inside resolveUnitOptions fires only on inline
	// --units without --yes, the one interactive run that skips the picker.
	const selectedIds = new Set([...resolution.ids, ...tracked.ids]);
	const seededOptions = ownedOptions({ ...pickerFlavors, ...config?.options }, selectedUnits);
	const optionSelections = await resolveUnitOptions(selectedUnits, seededOptions, !skipApply, {
		targetDir: target.dir,
		selected: selectedIds,
		tracked: new Set(tracked.ids),
		recorded: tracked.options,
	});
	const violation = couplingViolationMessage(optionSelections, selectedIds, selectedUnits);
	if (violation) {
		// Like the dry run, write the refusal to stderr so a `2>` capture or CI log
		// finds it apart from clack's chrome on stdout.
		log.error(violation, { output: process.stderr });
		process.exit(1);
	}
	const units = withTrackedGitignore(selectedUnits, tracked.ids, catalog.units).map((unit) =>
		applyGitignore(
			applyVscodeSettings(
				applyLintStaged(applyUnitOptions(unit, optionSelections), selectedIds),
				selectedIds,
			),
			selectedIds,
			catalog.units,
		),
	);

	note(
		formatPlan(units, resolution.auto, resolution.requiredBy, pm, latest, target.mode === 'new'),
		'Plan',
	);

	const projectName = target.mode === 'new' ? basename(target.dir) : undefined;

	// --dry-run reports the same resolved plan a real run would apply, then
	// stops before the first write. It sits ahead of the Apply gate so it works
	// the same whether the selection came from a prompt or a --config recipe.
	if (opts.dryRun) {
		const plans = units.flatMap((unit) =>
			unit.files.map((file) =>
				planFileOp(file, {
					pkgRoot: templateRoot(catalog, unit.id),
					targetDir: target.dir,
					...(projectName !== undefined ? { projectName } : {}),
				}),
			),
		);
		note(formatDryRun(plans, opts.diff ?? false), 'Dry run (no files written)');
		for (const plan of plans) {
			if (plan.unparseable) log.warn(formatUnparseableSkip(plan.rel.split(sep).join('/')));
		}
		log.success(formatDryRunSummary(plans));
		outro('Dry run: nothing written.');
		return { ok: true };
	}

	// A recipe or --yes already opts in; asking again would just slow CI down.
	// Inline --units without --yes still confirms, so a typo'd id is catchable.
	if (!skipApply) {
		const proceed = await confirm({ message: 'Apply?', initialValue: true });
		if (isCancel(proceed)) return cancelAndExit();
		if (!proceed) {
			cancel('Cancelled.');
			return { ok: true };
		}
	}

	// Opened ahead of the first write, because the only bytes worth restoring are
	// the ones that stood before this run touched anything. A failed install can
	// then be undone exactly, rather than leaving the user with config for a
	// toolchain that never installed (#114).
	const journal = createJournal();
	const rollBack = (): void => {
		const rollback = rollbackJournal(journal);
		const rolledBack = formatRollbackReport(rollback, target.dir);
		if (rollback.failures.length > 0) log.warn(rolledBack);
		else log.success(rolledBack);
	};

	const copyResults: CopyResult[] = [];
	// This loop is the one place that knows which unit each write belongs to, so
	// attribution and the file's mode are captured here for the state file.
	const writes: TrackedWrite[] = [];
	let installResult: WriteAndInstallResult;
	try {
		for (const unit of units) {
			for (const file of unit.files) {
				const result = await copyFileOp(file, {
					pkgRoot: templateRoot(catalog, unit.id),
					targetDir: target.dir,
					...(projectName !== undefined ? { projectName } : {}),
					...(config?.onConflict !== undefined ? { onConflict: config.onConflict } : {}),
					journal,
				});
				copyResults.push(result);
				// A user-skip leaves the user's own file in place; tracking it would hand
				// it to remove and update as template output (#214). An identical skip is
				// the template's bytes, so it stays tracked. An unparseable skip is the
				// same: the file is the user's and unbranded never wrote it.
				if (result.reason !== 'user-skip' && result.reason !== 'unparseable') {
					writes.push({ dest: result.dest, unit: unit.id, mode: file.mode ?? 'copy' });
				}
			}
		}

		const count = (action: CopyResult['action']): number =>
			copyResults.filter((r) => r.action === action).length;
		log.success(
			`Files: ${count('copied')} written, ${count('overwrote')} overwritten, ` +
				`${count('merged')} merged, ${count('appended')} appended, ${count('skipped')} skipped.`,
		);

		// Only package.json takes the --latest specs; the plan note and post-installs
		// keep the manifest's `units`.
		installResult = await writeAndInstall({
			targetDir: target.dir,
			pm,
			units: specsToWrite(units, heldPins(selectedUnits, optionSelections), latest),
			latest,
			// Undefined on an interactive run, which is what makes dependency
			// collisions prompt. resolveConfig defaults it to 'overwrite' on every
			// non-interactive path, so a --yes run never reaches a picker.
			...(config?.onConflict !== undefined ? { onConflict: config.onConflict } : {}),
			journal,
		});
	} catch (err) {
		// Anything that stops the run here lands after the first write and before
		// recordState, so no later command could find these files. Undo them before
		// the error or the cancel surfaces (#217).
		if (journal.entries().length > 0) rollBack();
		if (err instanceof CancelledError) return cancelAndExit();
		throw err;
	}

	// Record what landed so `unbranded diff` can later tell a user's edits from a
	// stale template. Runs after writeAndInstall so the files it computes outside
	// the copy loop (.nvmrc, .vscode/extensions.json) get hashed too; those land
	// before the install spawn, so a cancelled install still leaves a complete
	// file map. A --dry-run returns earlier and never records state, and a
	// rolled-back install skips it deliberately: with the files gone, a state
	// file describing them would be a map to nothing.
	const recordState = (): void => {
		writeStateFile({
			targetDir: target.dir,
			units: stateUnitsFor(catalog, resolution.ids, target.dir),
			writes: [
				...writes,
				...installResult.computedWrites.map((w) => ({
					dest: w.path,
					unit: w.unit,
					mode: 'computed' as const,
				})),
			],
			options: optionSelections,
		});
	};

	// `failed` implies a package manager actually ran, so pm is non-null here;
	// testing it keeps that provable rather than asserted.
	if (pm && installResult.failed) {
		log.error(formatInstallFailure(pm, installResult.installExitCode, installResult.addedScripts));

		// Only a fully interactive run gets the choice. Everything else rolls
		// back, because nobody is watching to make the call and a half-applied
		// toolchain is the worse thing to walk away from: lint config pointing at
		// a binary that isn't there, and lifecycle scripts armed to fire on the
		// next install. Same gate dependency collisions use, so one run never
		// prompts for one and not the other.
		const action = await resolveInstallFailure(config === null ? undefined : 'rollback');

		if (action === 'rollback') {
			rollBack();
			outro('Rolled back.');
			return { ok: false };
		}

		// Unlike the apply-time cancels above, Ctrl-C here keeps the written
		// files, so state has to be recorded anyway. Skipping it would orphan
		// them from `diff` and `remove`, which is the one thing worse than
		// keeping them.
		if (action === 'cancel') {
			recordState();
			return cancelAndExit('Cancelled. Files kept.');
		}

		log.warn(formatKeepLine(pm, target.dir));
	}

	recordState();

	if (installResult.cancelled) {
		log.warn(`Install interrupted. Re-run \`${pm} install\` in ${target.dir} to finish.`);
	} else if (installResult.error) {
		log.error(installResult.error);
	} else if (!pm) {
		log.message(formatNoPmNextSteps(target.dir, units));
	}

	// New projects get a git repo before post-installs run: husky's post-install
	// gates on `.git`, so initializing here (not after) is what lets husky wire up
	// its hooks in the same pass. Augment targets already have their own repo.
	if (target.mode === 'new') {
		await maybeInitGit({
			targetDir: target.dir,
			...(config?.git !== undefined ? { plan: config.git } : {}),
		});
	}

	// Post-installs only make sense if the install step actually ran. Without
	// node_modules the husky/playwright binaries aren't on PATH yet.
	if (pm && installResult.installed) {
		// A recipe or --units run already merged the flag into config. On a picker
		// run, the flag answers only these prompts (#105).
		const auto = config?.postInstall ?? postInstallAnswer;
		const post = await runPostInstalls({
			targetDir: target.dir,
			pm,
			units,
			...(auto !== undefined ? { auto } : {}),
		});
		// State is already recorded, so the files stay tracked; this exits the way
		// every other Ctrl-C in the run does.
		if (post.cancelled) return cancelAndExit();
	}

	// Explore interactively once, then replay everywhere: offer to freeze this run
	// as a recipe. Only on a fully interactive run — a config or inline-flag run
	// already has its source of truth, so re-emitting one is circular. Defaults to
	// No so nobody who doesn't care pays more than one Enter.
	const usedInlineFlags =
		inline.units !== undefined ||
		inline.pm !== undefined ||
		inline.onConflict !== undefined ||
		inline.postInstall !== undefined ||
		Boolean(inline.yes);
	if (config === null && !usedInlineFlags) {
		const save = await confirm({
			message: 'Save this configuration as a recipe? (recipe.json)',
			initialValue: false,
		});
		if (isCancel(save)) return cancelAndExit();
		if (save) {
			const version = (
				JSON.parse(readFileSync(join(PKG_ROOT, 'package.json'), 'utf-8')) as { version: string }
			).version;
			const dest = join(target.dir, 'recipe.json');
			// The recipe lands in the project root, so a units directory recorded
			// relative to the target is already relative to the recipe beside it.
			const recorded = stateUnitsFor(catalog, resolution.ids, target.dir);
			const unitsDir = recorded.find((u) => u.source.kind === 'dir')?.source as
				| { path: string }
				| undefined;
			writeFileSync(
				dest,
				serializeRecipe(
					buildRecipe({
						ids: resolution.ids,
						pm,
						latest,
						...(projectName !== undefined ? { projectName } : {}),
						options: optionSelections,
						version,
						...(unitsDir !== undefined ? { unitsDir: unitsDir.path } : {}),
					}),
				),
			);
			log.success(`Saved ${dest}. Replay it with \`unbranded --config recipe.json\`.`);
		}
	}

	outro('Done.');

	// An interrupted install stays ok: the files and state are already on disk and
	// the warn above tells the user how to finish, which is a different situation
	// from an install that ran and failed. A failure that got here chose to keep
	// its files, and keeping them doesn't make the run a success: the scaffold
	// still isn't installed, and cli.ts turns this flag into the exit code CI
	// reads (#114).
	return { ok: !installResult.failed };
}

// Resolve every selected unit's options to a concrete value. Precedence: a value
// already supplied by the recipe/inline flags wins; otherwise an interactive run
// prompts (defaulted from the environment), and a non-interactive one takes that
// same environment default. Returns the full map so applyUnitOptions can bake it
// in and save-recipe can record exactly what was chosen.
async function resolveUnitOptions(
	units: AnyUnit[],
	fromConfig: Record<string, string> | undefined,
	interactive: boolean,
	ctx: OptionContext,
): Promise<Record<string, string>> {
	const selections: Record<string, string> = { ...fromConfig };

	for (const unit of units) {
		for (const option of unit.options ?? []) {
			if (selections[option.key] !== undefined) continue;

			const fallback = optionDefault(option, ctx);
			if (!interactive) {
				selections[option.key] = fallback;
				continue;
			}

			const allowed = allowedValues(option, ctx.selected);
			const chosen = await select<string>({
				message: `${unit.label}: ${option.label}`,
				options: option.choices
					.filter((c: UnitOption['choices'][number]) => allowed.includes(c.value))
					.map((c: UnitOption['choices'][number]) => ({
						value: c.value,
						label: c.label,
						...(c.hint !== undefined ? { hint: c.hint } : {}),
					})),
				initialValue: fallback,
			});
			if (isCancel(chosen)) return cancelAndExit();
			selections[option.key] = chosen;
		}
	}

	return selections;
}

// What an option defaults to when the run doesn't name a value.
interface OptionContext {
	targetDir: string;
	// The units a coupling counts. runInit passes the resolved set plus tracked units,
	// so a coupling sees an installed core-eslint. The picker seed passes tracked
	// units alone, because the picker bends against its own selection.
	selected: ReadonlySet<string>;
	// Units the state file already tracks. A tracked core-typescript with no
	// recorded tsFlavor is a pre-#117 install, which has always had the DOM libs.
	tracked: ReadonlySet<string>;
	// The state file's options, so augmenting a project keeps its recorded line.
	recorded: Record<string, string>;
}

// Where an option default comes from the environment rather than a static value.
// F-14 will fold this into the option schema. The lint flavors sniff the target's
// dependencies (a repo that pulls next/react wants that flavor, everything else
// gets base). A line option prefers the recorded value, then the major the
// project's package.json declares, so re-running init on a TS 6 project doesn't
// reset it to 7. Either way a coupling gets the last word, since nobody chose a
// defaulted value.
function optionDefault(option: UnitOption, ctx: OptionContext): string {
	if (option.key === 'eslintFlavor' || option.key === 'oxlintFlavor')
		return detectEslintFlavor(targetDependencyNames(ctx.targetDir));
	if (option.key === 'tsFlavor') return tsFlavorDefault(option, ctx);
	return LINE_OPTIONS.includes(option.key)
		? resolveLine(option, ctx.recorded[option.key], declaredSpecs(ctx.targetDir), ctx.selected)
		: constrain(option.key, option.default, ctx.selected);
}

// Narrowing to node is for new scaffolds and explicit choices. A re-run must
// never quietly drop DOM from a project that had it, so an install from before
// tsFlavor existed keeps dom, and so does a project that already pulls React.
function tsFlavorDefault(option: UnitOption, ctx: OptionContext): string {
	const recorded = ctx.recorded[option.key];
	if (recorded !== undefined && option.choices.some((c) => c.value === recorded)) return recorded;
	const legacy = legacyTsFlavor(ctx.tracked);
	if (legacy) return legacy;
	const sniffed = detectEslintFlavor(targetDependencyNames(ctx.targetDir));
	return sniffed === 'react' || sniffed === 'next' ? 'dom' : 'node';
}

function targetDependencyNames(targetDir: string): string[] {
	const read = readPackageJson(targetDir);
	if (read.kind !== 'ok') return [];
	return [
		...Object.keys(read.pkg.dependencies ?? {}),
		...Object.keys(read.pkg.devDependencies ?? {}),
	];
}

// Seed the picker's flavor tags with the same environment-sniffed default the
// follow-up select prompt used to compute, so the row starts on the right flavor (a
// repo pulling next/react opens on that flavor) before the user cycles it.
function pickerInitialFlavors(units: AnyUnit[], ctx: OptionContext): Record<string, string> {
	const flavors: Record<string, string> = {};
	for (const unit of units) {
		for (const option of unit.options ?? []) flavors[option.key] = optionDefault(option, ctx);
	}
	return flavors;
}

// Exported for direct testing — pure, no clack. `requiredBy` maps each auto-added
// unit to the unit that pulled it in (resolver's nearest-requirer), so the plan can
// explain a surprise entry rather than just tagging it "(auto)".
export function formatPlan(
	units: AnyUnit[],
	auto: string[],
	requiredBy: Record<string, string>,
	pm: Pm | null,
	latest: boolean,
	// A null pm also comes from `--pm null` or a recipe's `pm: null` on a project
	// that has a package.json, so "no package.json" is only true for a fresh target.
	freshProject = false,
): string {
	const lines: string[] = [];
	const labelById = new Map(units.map((u) => [u.id, u.label]));

	for (const u of units) {
		const requirer = requiredBy[u.id];
		const requirerLabel = requirer ? labelById.get(requirer) : undefined;
		// Bare "(auto)" is a defensive fallback: auto and requiredBy come from the
		// same resolver call, so a missing attribution shouldn't happen, but printing
		// "required by undefined" would be worse than saying nothing.
		const autoTag = auto.includes(u.id)
			? requirerLabel
				? ` (auto — required by ${requirerLabel})`
				: ' (auto)'
			: '';
		lines.push(`  • ${u.label}${autoTag}`);
	}

	const fileCount = units.reduce((n, u) => n + u.files.length, 0);
	const depCount = units.reduce(
		(n, u) =>
			n + Object.keys(u.dependencies ?? {}).length + Object.keys(u.devDependencies ?? {}).length,
		0,
	);

	lines.push('');
	const installLine = pm
		? `install via ${pm}`
		: freshProject
			? 'no install (no package.json)'
			: 'no install (pm is null)';
	lines.push(
		`${units.length} units · ${fileCount} files · ${depCount} deps (${latest ? 'latest' : 'pinned'}) · ${installLine}`,
	);

	return lines.join('\n');
}

// Left-padded verbs so the paths line up in a column, matching the tone of the
// real run's per-file reporting. Order follows the plan list, not the outcome,
// so the report reads top-to-bottom the way the files were resolved.
const UNPARSEABLE_LABEL = 'left as is';

const PLAN_LABELS: Record<PlanOutcome, string> = {
	create: 'would create',
	merge: 'would merge',
	append: 'would append',
	skip: 'identical',
	conflict: 'conflict',
};

function formatDryRun(plans: FilePlan[], withDiff: boolean): string {
	const width = Math.max(
		UNPARSEABLE_LABEL.length,
		...Object.values(PLAN_LABELS).map((l) => l.length),
	);
	const lines: string[] = [];

	for (const plan of plans) {
		const label = plan.unparseable ? UNPARSEABLE_LABEL : PLAN_LABELS[plan.outcome];
		lines.push(`${label.padEnd(width)}  ${plan.rel}`);
		if (withDiff) {
			const diff = renderPlanDiff(plan);
			if (diff) lines.push(diff);
		}
	}

	return lines.join('\n');
}

function formatDryRunSummary(plans: FilePlan[]): string {
	const count = (outcome: PlanOutcome): number =>
		plans.filter((p) => p.outcome === outcome && !p.unparseable).length;
	const unparseable = plans.filter((p) => p.unparseable).length;
	// Mirrors the real run's `Files: N written…` line, swapped to would-phrasing.
	// Conflicts get their own tail count since dry-run reports them instead of
	// resolving them into a write or a skip.
	const tail = unparseable > 0 ? `, ${unparseable} left as is (not strict JSON).` : '.';
	return (
		`Would: ${count('create')} written, ${count('merge')} merged, ` +
		`${count('append')} appended, ${count('skip')} skipped, ${count('conflict')} conflicts${tail}`
	);
}

function formatNoPmNextSteps(targetDir: string, units: AnyUnit[]): string {
	const deps = new Set<string>();
	const devDeps = new Set<string>();
	for (const u of units) {
		for (const name of Object.keys(u.dependencies ?? {})) deps.add(name);
		for (const name of Object.keys(u.devDependencies ?? {})) devDeps.add(name);
	}

	// writeAndInstall seeds a package.json even when install is skipped, so by
	// the time we print this one already exists on disk. Suggesting `npm init`
	// then would clobber the seeded manifest — only offer it when there's
	// genuinely nothing to install against.
	const hasPkg = existsSync(join(targetDir, 'package.json'));

	const lines: string[] = [
		hasPkg
			? 'Files written. Install was skipped; run install to finish.'
			: 'Files written. Install was skipped because no package.json was detected.',
		'',
		`  cd ${targetDir}`,
	];
	if (!hasPkg) lines.push('  npm init -y           # or pnpm init / yarn init / bun init');
	if (deps.size > 0) lines.push(`  npm install ${[...deps].sort().join(' ')}`);
	if (devDeps.size > 0) lines.push(`  npm install -D ${[...devDeps].sort().join(' ')}`);
	return lines.join('\n');
}
