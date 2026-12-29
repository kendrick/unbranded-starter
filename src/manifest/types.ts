export type UnitId =
	| 'core-eslint'
	| 'core-oxlint'
	| 'core-stylelint'
	| 'core-typescript'
	| 'core-tailwind'
	| 'core-vitest'
	| 'core-postcss'
	| 'core-editorconfig'
	| 'core-node-version'
	| 'core-gitattributes'
	| 'core-gitignore'
	| 'opt-monorepo'
	| 'opt-husky'
	| 'opt-playwright'
	| 'opt-shadcn'
	| 'opt-vscode'
	| 'opt-ci-github';

export type Category =
	| 'foundation'
	| 'lint'
	| 'style'
	| 'types'
	| 'test'
	| 'e2e'
	| 'monorepo'
	| 'ui'
	| 'git'
	| 'editor'
	| 'ci';

export interface FileOp {
	// Path relative to the unit's own directory, written posix-style. For the
	// built-in catalog that directory is PKG_ROOT; a unit loaded from disk or a
	// pack resolves against wherever its definition lives, which is what lets the
	// same definition move between the three without rewriting its paths.
	// Authors don't need to think about platform; the runtime joins to native
	// paths via node:path, and files are copied as buffers so Windows \r\n stays
	// intact. Exactly one of `src` or `content` is set.
	src?: string;

	// Inline payload, an alternative to `src` for content computed at selection
	// time rather than shipped as a static template. A flavored unit (core-eslint)
	// bakes its generated config here; it still flows through the same conflict,
	// dry-run, and state-hashing pipeline a copied file gets. Mutually exclusive
	// with `src`.
	content?: string;

	// Path relative to the target cwd. Supports {projectName} interpolation
	// for new-project flows where the directory name is decided at runtime.
	dest: string;

	// Override the destination filename. The reason this exists: npm strips
	// top-level `.gitignore` from tarballs, so we ship it as
	// `.gitignore.template` and rename on copy.
	rename?: string;

	mode?: 'copy' | 'merge-json' | 'append-if-missing';

	// merge-json is existing-wins, so it can't drop a key another unit wrote,
	// and switching lint units would leave the old unit's editor settings
	// behind. Before the merge, merge-json deletes each listed key whose on-disk
	// value still deep-equals `value`, so a key the user changed stays. Paths
	// are segment arrays because VS Code setting names contain dots. Only
	// merge-json reads `retire` and only generators set it; validate-unit
	// rejects it on a user unit.
	retire?: Array<RetireEntry>;
}

export interface RetireEntry {
	path: string[];
	value: unknown;
}

export interface PostInstall {
	id: string;

	// Binary + args, run through the detected PM's exec wrapper. Authors write
	// `['husky', 'init']` once; the runtime prepends `pnpm exec`, `npm exec --`,
	// `yarn exec`, or `bun x` depending on the user's PM.
	command: string[];

	prompt: string;
	default: boolean;

	// Hard precondition the runtime checks before spawning. Today the only
	// value is 'git' (husky needs a repo); kept open as a string union
	// so we can add others without churning every postInstall entry.
	requires?: 'git';
}

// One selectable choice within a UnitOption. The effects (files, deps) are baked
// into a concrete unit by applyUnitOptions when this choice is picked, so the rest
// of the pipeline never sees an option — just a resolved Unit.
export interface UnitOptionChoice {
	value: string;
	label: string;
	hint?: string;
	// Overlaid onto the unit when chosen: files append, deps merge (choice wins).
	files?: FileOp[];
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
}

// A per-unit variant axis (core-eslint's flavor is the first). Declarative on
// purpose: the choices drive the interactive prompt, the recipe `options` field,
// and `list` surfacing from one source. F-14 formalizes this into the published
// unit schema; keep it data.
export interface UnitOption {
	// Globally unique across units so a recipe's flat `options` map is unambiguous.
	key: string;
	label: string;
	choices: UnitOptionChoice[];
	// The value used when nothing else resolves it (no prompt, no recipe field, no
	// detection). A per-unit detection default (e.g. read the target's deps) lives
	// in the selection layer, not here, so this stays pure data.
	default: string;
}

export interface PackageJsonPatch {
	scripts?: Record<string, string>;
	engines?: Record<string, string>;
	packageManager?: string;
}

// Parametrized on the id type so the internal catalog and the published
// authoring contract are one definition rather than two that drift. Built-ins
// instantiate it closed (`UnitBase<UnitId>`) and keep exhaustiveness checking;
// units loaded from disk or an npm pack instantiate it open (`UnitBase<string>`),
// since their ids can't be known at compile time.
export interface UnitBase<Id extends string> {
	id: Id;
	category: Category;
	label: string;
	description: string;
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	files: FileOp[];

	// Variant axes for this unit. A unit with options is resolved to a concrete
	// unit by applyUnitOptions before the plan/copy/install pipeline runs.
	options?: UnitOption[];

	// Marketplace ids (publisher.name) this unit wants recommended in VS Code.
	// opt-vscode reads these across the *selected* units to generate
	// .vscode/extensions.json, so the recommendation set tracks what the user
	// actually installed rather than a frozen blob. Authorable, but redacted from
	// `list --json`—the public catalog is an explicit allowlist (see list.ts).
	recommendedExtensions?: string[];

	// Lines this unit wants in .gitignore. core-gitignore unions them across the
	// selected units, so a tool's output dir is ignored only when the tool is.
	gitignore?: string[];

	// Resolver semantics during selection:
	//   implies  — auto-select these too
	//   excludes — symmetric; selecting either side blocks the other
	//   requires — hard precondition; error if any are missing from the set
	implies?: Id[];
	excludes?: Id[];
	requires?: Id[];

	postInstall?: PostInstall[];
	packageJsonPatch?: PackageJsonPatch;

	// Printed by `unbranded remove` as a next step when the unit leaves residue
	// its file/package.json back-out can't reach (git config, installed browsers).
	// Guidance only — remove never executes anything destructive on its own.
	removeNotes?: string;
}

// The built-in catalog: ids closed to the seventeen shipped units.
export type Unit = UnitBase<UnitId>;

// The published authoring contract (F-14). Ids are open because a unit loaded
// from a directory or an npm pack names itself, and it carries `schema` so a
// definition read off disk states which contract version it was written against.
export interface UnitDefinition extends UnitBase<string> {
	schema: number;
}

// The open shape plumbing code should hold once units can come from more than
// the built-in catalog — a `Unit` is always assignable here, but the reverse
// isn't, so downstream `Set`/`Map`/`Record` structures stop rejecting a
// namespaced id from a directory or pack source.
export type AnyUnit = UnitBase<string>;

// Where a resolved unit came from. `pack` is typed ahead of #42 (npm-published
// unit packs) so the state schema settles its shape once, rather than needing
// a second migration when packs land; nothing constructs it yet.
export type UnitSource =
	| { kind: 'builtin' }
	| { kind: 'dir'; path: string }
	| { kind: 'pack'; name: string; version: string };

// An option whose allowed values depend on another unit being in the resolved set.
// typescript-eslint can't load TS 7, so beside core-eslint typescriptLine is held
// to 6. A defaulted value bends to `default`; an explicit one outside `allowed`
// fails the run.
export interface OptionCoupling {
	key: string;
	when: string;
	allowed: string[];
	default: string;
	reason: string;
}

// Exists because `implies` names one unit, and some needs are for a role. opt-ci-github
// needs a lint unit: implying core-eslint forced ESLint (and TS 6) on oxlint users, and
// implying core-oxlint would collide with core-eslint through its `excludes`.
export interface ImpliesOneOf {
	unit: string;
	anyOf: string[];
	fallback: string;
}
