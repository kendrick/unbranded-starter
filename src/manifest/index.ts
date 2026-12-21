import type { EslintFlavor } from './eslint-config';
import type { OxlintFlavor } from './oxlint-config';
import type { TsFlavor } from './tsconfig-base';
import type { ImpliesOneOf, OptionCoupling, Unit, UnitOptionChoice } from './types';
import { buildEslintConfig, ESLINT_FLAVORS, eslintDevDependencies } from './eslint-config';
import {
	buildOxfmtConfig,
	buildOxlintConfig,
	OXC_DEV_DEPENDENCIES,
	OXLINT_FLAVORS,
} from './oxlint-config';
import { buildTsconfigBase, TS_FLAVORS } from './tsconfig-base';

// core-eslint's three flavors, built as UnitOption choices. Each choice ships the
// exact plugins it needs and a generated eslint.config.mjs delivered inline (via
// FileOp.content) so it flows through the same conflict/dry-run/state pipeline a
// copied file gets. base pulls zero React packages; react and next layer on.
const ESLINT_FLAVOR_META: Record<EslintFlavor, { label: string; hint: string }> = {
	base: {
		label: 'Base (TypeScript only)',
		hint: 'No React or Next plugins — for Node libraries and CLIs',
	},
	react: { label: 'React', hint: 'React, react-hooks, and strict jsx-a11y' },
	next: { label: 'Next.js', hint: 'React plus Next.js performance rules' },
};

const ESLINT_FLAVOR_CHOICES: UnitOptionChoice[] = ESLINT_FLAVORS.map((flavor) => ({
	value: flavor,
	label: ESLINT_FLAVOR_META[flavor].label,
	hint: ESLINT_FLAVOR_META[flavor].hint,
	devDependencies: eslintDevDependencies(flavor),
	files: [{ content: buildEslintConfig(flavor), dest: 'eslint.config.mjs' }],
}));

const OXLINT_FLAVOR_META: Record<OxlintFlavor, { label: string; hint: string }> = {
	base: {
		label: 'Base (TypeScript only)',
		hint: 'No React or Next rules — for Node libraries and CLIs',
	},
	react: { label: 'React', hint: 'React and jsx-a11y rules' },
	next: { label: 'Next.js', hint: 'React plus Next.js rules' },
};

const TYPESCRIPT_LINE_CHOICES: UnitOptionChoice[] = [
	{
		value: '7',
		label: 'TypeScript 7',
		hint: "Native compiler. typescript-eslint can't load it yet, so it pairs with oxlint",
		devDependencies: { typescript: '7.1.2' },
	},
	{
		value: '6',
		label: 'TypeScript 6',
		hint: 'Works with either lint unit',
		devDependencies: { typescript: '6.0.3' },
	},
];

const TS_FLAVOR_META: Record<TsFlavor, { label: string; hint: string }> = {
	node: { label: 'Node (no DOM)', hint: 'ES2022 libs only, for libraries and CLIs' },
	dom: {
		label: 'Browser (DOM)',
		hint: 'Adds DOM and DOM.Iterable, for apps that run in a browser',
	},
};

// Every flavor writes the same dest, so tsconfig.base.json lives on the choice and
// never in core-typescript's static files, where two writers would collide.
const TS_FLAVOR_CHOICES: UnitOptionChoice[] = TS_FLAVORS.map((flavor) => ({
	value: flavor,
	label: TS_FLAVOR_META[flavor].label,
	hint: TS_FLAVOR_META[flavor].hint,
	files: [{ content: buildTsconfigBase(flavor), dest: 'tsconfig.base.json' }],
}));

// Both configs ride on the choice rather than the unit so they stay out of
// `list --json`, which never surfaces inline file content.
const OXLINT_FLAVOR_CHOICES: UnitOptionChoice[] = OXLINT_FLAVORS.map((flavor) => ({
	value: flavor,
	label: OXLINT_FLAVOR_META[flavor].label,
	hint: OXLINT_FLAVOR_META[flavor].hint,
	files: [
		{ content: buildOxlintConfig(flavor), dest: '.oxlintrc.json' },
		{ content: buildOxfmtConfig(), dest: '.oxfmtrc.json' },
	],
}));

// Versions pinned exactly. `unbranded --latest` is the escape hatch when
// users want bleeding edge; the default favors reproducibility.
//
// Order here drives the multiselect group order: foundation first, monorepo
// last. Within each category, units appear in the order declared.
export const UNITS: Unit[] = [
	{
		id: 'core-editorconfig',
		category: 'foundation',
		label: 'EditorConfig',
		description: 'Cross-editor whitespace and charset rules.',
		files: [{ src: '.editorconfig', dest: '.editorconfig' }],
		recommendedExtensions: ['editorconfig.editorconfig'],
	},
	{
		id: 'core-gitattributes',
		category: 'foundation',
		label: 'Git attributes',
		description:
			'Normalizes line endings to LF and marks common binaries so diffs and merges stay clean.',
		files: [
			// Shipped as templates/gitattributes (no leading dot) so npm keeps it in
			// the tarball; it lands as .gitattributes in the target.
			{ src: 'templates/gitattributes', dest: '.gitattributes' },
		],
	},
	{
		id: 'core-gitignore',
		category: 'foundation',
		label: 'Git ignore',
		description: 'Ignores node_modules; other units add the build and test output they produce.',
		// The content is a stand-in: applyGitignore swaps in the union of the selected
		// units' lines, and append-if-missing keeps whatever the user already had.
		gitignore: ['node_modules/'],
		files: [{ content: 'node_modules/\n', dest: '.gitignore', mode: 'append-if-missing' }],
	},
	{
		id: 'core-node-version',
		category: 'foundation',
		label: 'Node version pin',
		description:
			'Pins .nvmrc, engines.node, and the Corepack packageManager to your current toolchain.',
		// No static files. .nvmrc and the two package.json pins are computed at
		// write time from the running node major and the detected package manager
		// (see install/run.ts), so they track the environment rather than a value
		// frozen when this CLI was published. That's also why it owns .nvmrc alone
		// — a static copy from core-editorconfig could only ever be a stale guess.
		files: [],
	},
	{
		id: 'core-eslint',
		category: 'lint',
		label: 'ESLint',
		description:
			'@antfu base in a base/react/next flavor; jsx-a11y strict on the React flavors, dprint formatting for non-code files.',
		// The config and its plugins vary by flavor, so neither is static: the
		// eslintFlavor option below supplies eslint.config.mjs (as inline content)
		// and the exact devDependencies for the chosen flavor. A plain Node CLI
		// (base) then never gets React-ecosystem packages it can't use.
		files: [],
		options: [
			{
				key: 'eslintFlavor',
				label: 'ESLint flavor',
				default: 'base',
				choices: ESLINT_FLAVOR_CHOICES,
			},
		],
		packageJsonPatch: {
			scripts: {
				'lint': 'eslint .',
				'lint:fix': 'eslint . --fix',
			},
		},
		recommendedExtensions: ['dbaeumer.vscode-eslint'],
		// The eslint config sets `typescript: true`, which makes the antfu
		// preset attempt to load typescript. Without TS installed the config
		// itself fails to load — pull it in automatically. True in every flavor.
		implies: ['core-typescript'],
	},
	{
		id: 'core-oxlint',
		category: 'lint',
		label: 'oxlint + oxfmt',
		description:
			'oxlint and oxfmt in a base/react/next flavor. Native binaries, so there are no plugins to install.',
		files: [],
		devDependencies: { ...OXC_DEV_DEPENDENCIES },
		options: [
			{
				key: 'oxlintFlavor',
				label: 'oxlint flavor',
				default: 'base',
				choices: OXLINT_FLAVOR_CHOICES,
			},
		],
		packageJsonPatch: {
			scripts: {
				// A fresh scaffold has no source yet, and plain `oxlint` exits 1 when it
				// finds nothing to lint. Real findings still exit 1 with the flag.
				'lint': 'oxlint --no-error-on-unmatched-pattern',
				'lint:fix': 'oxlint --no-error-on-unmatched-pattern --fix',
				'format': 'oxfmt',
			},
		},
		recommendedExtensions: ['oxc.oxc-vscode'],
		// Two lint units would fight over the `lint` script and format every file twice.
		excludes: ['core-eslint'],
		implies: ['core-typescript'],
	},
	{
		id: 'core-typescript',
		category: 'types',
		label: 'TypeScript',
		description:
			'Strict suite with noUncheckedIndexedAccess plus the rest, with Node-only or DOM lib types.',
		gitignore: ['*.tsbuildinfo'],
		files: [
			// A small tsconfig.json that extends the base. The plan calls this
			// out specifically — `extends` beats deep-merging for clarity.
			{ src: 'templates/tsconfig.json', dest: 'tsconfig.json' },
		],
		devDependencies: {
			'@types/node': '26.6.12',
		},
		options: [
			{
				key: 'typescriptLine',
				label: 'TypeScript line',
				default: '7',
				choices: TYPESCRIPT_LINE_CHOICES,
			},
			{
				key: 'tsFlavor',
				label: 'TypeScript libs',
				default: 'node',
				choices: TS_FLAVOR_CHOICES,
			},
		],
		packageJsonPatch: {
			scripts: {
				typecheck: 'tsc --noEmit',
			},
		},
	},
	{
		id: 'core-stylelint',
		category: 'style',
		label: 'Stylelint',
		description: 'CSS linting with stylelint-config-standard plus a Tailwind-aware preset.',
		files: [{ src: 'stylelint.config.mjs', dest: 'stylelint.config.mjs' }],
		devDependencies: {
			'stylelint': '18.2.0',
			'stylelint-config-standard': '41.1.0',
			'@dreamsicle.io/stylelint-config-tailwindcss': '1.3.2',
		},
		packageJsonPatch: {
			scripts: {
				'lint:css': 'stylelint "**/*.css" --allow-empty-input',
				'lint:css:fix': 'stylelint "**/*.css" --fix --allow-empty-input',
			},
		},
		recommendedExtensions: ['stylelint.vscode-stylelint'],
	},
	{
		id: 'core-tailwind',
		category: 'style',
		label: 'Tailwind v4',
		description:
			'No JS config — Tailwind v4 is CSS-only. Add `@import "tailwindcss";` to your stylesheet.',
		// Tailwind v4 ships zero config files. Manifest is deps-only.
		files: [],
		devDependencies: {
			tailwindcss: '4.3.5',
		},
		recommendedExtensions: ['bradlc.vscode-tailwindcss'],
	},
	{
		id: 'core-postcss',
		category: 'style',
		label: 'PostCSS (non-Vite Tailwind)',
		description:
			'Loads Tailwind v4 in Next.js and other non-Vite bundlers. On Vite (Astro, SvelteKit, Nuxt) use @tailwindcss/vite instead.',
		files: [{ src: 'postcss.config.mjs', dest: 'postcss.config.mjs' }],
		// PostCSS is only one of Tailwind v4's entry points. A Vite project (Astro,
		// SvelteKit, Nuxt) reaches Tailwind through @tailwindcss/vite and never
		// loads the adapter, so it belongs to the unit that ships the config. On
		// core-tailwind it would follow every Tailwind install, and `remove` would
		// credit it to the wrong unit.
		devDependencies: {
			'@tailwindcss/postcss': '4.3.5',
		},
		// The shipped config refers to @tailwindcss/postcss; without Tailwind
		// installed, builds break at PostCSS plugin resolution time.
		implies: ['core-tailwind'],
	},
	{
		id: 'core-vitest',
		category: 'test',
		label: 'Vitest',
		description: 'Baseline jsdom test setup with the common excludes.',
		gitignore: ['coverage/'],
		files: [{ src: 'vitest.config.ts', dest: 'vitest.config.ts' }],
		devDependencies: {
			vitest: '5.1.2',
			jsdom: '31.3.0',
		},
		packageJsonPatch: {
			scripts: {
				'test': 'vitest run',
				'test:watch': 'vitest',
			},
		},
		recommendedExtensions: ['vitest.explorer'],
	},
	{
		id: 'opt-playwright',
		category: 'e2e',
		label: 'Playwright + axe',
		description: 'Mobile-first device matrix with @axe-core/playwright wired up.',
		gitignore: ['test-results/', 'playwright-report/', 'blob-report/'],
		files: [{ src: 'opt-in/playwright/playwright.config.ts', dest: 'playwright.config.ts' }],
		devDependencies: {
			'@playwright/test': '1.66.1',
			'@axe-core/playwright': '4.14.1',
		},
		packageJsonPatch: {
			scripts: {
				'test:e2e': 'playwright test',
			},
		},
		postInstall: [
			{
				id: 'playwright-browsers',
				command: ['playwright', 'install'],
				prompt: 'Download Playwright browsers now? (a few hundred MB)',
				default: true,
			},
		],
		recommendedExtensions: ['ms-playwright.playwright'],
	},
	{
		id: 'opt-shadcn',
		category: 'ui',
		label: 'shadcn/ui scaffold',
		description: 'components.json plus the cn() utility. Wire your stylesheet separately.',
		files: [
			{ src: 'opt-in/shadcn/components.json', dest: 'components.json' },
			{ src: 'opt-in/shadcn/lib-utils.ts', dest: 'src/lib/utils.ts' },
		],
		dependencies: {
			'clsx': '2.1.1',
			'tailwind-merge': '3.7.3',
		},
		// cn() uses tailwind-merge, which only earns its keep if Tailwind is
		// actually doing the styling. Without it the utility runs but does
		// nothing useful.
		implies: ['core-tailwind'],
	},
	{
		id: 'opt-husky',
		category: 'git',
		label: 'Husky + lint-staged',
		description: 'Pre-commit hook that runs lint-staged on changed files.',
		// lint-staged.config.mjs isn't listed: its contents depend on which lint unit
		// resolved, so applyLintStaged appends it once the set is known.
		files: [{ src: 'opt-in/husky-precommit/.husky/pre-commit', dest: '.husky/pre-commit' }],
		devDependencies: {
			'husky': '9.1.7',
			'lint-staged': '17.7.1',
		},
		packageJsonPatch: {
			// `prepare` is npm's lifecycle hook for fresh clones — running it
			// here means `pnpm install` after cloning rewires the hooks.
			scripts: {
				prepare: 'husky',
			},
		},
		postInstall: [
			{
				// The id still says `init` though the step runs plain `husky`.
				// src/install/post.ts prints the id in its step log and skip
				// warning, and test/e2e/git.spec.ts matches `Skipped husky-init`,
				// so renaming it would change both.
				id: 'husky-init',
				command: ['husky'],
				prompt: 'Run `husky` to wire the git hooks?',
				default: true,
				// husky writes git hooks, which only work in a real repo.
				requires: 'git',
			},
		],
		// husky wires core.hooksPath into .git/config, which file removal
		// can't reach. Without this note, commits keep trying to run a hook
		// that's gone.
		removeNotes:
			"husky set core.hooksPath in this repo's git config; run `git config --unset core.hooksPath` to fully detach the hooks.",
	},
	{
		id: 'opt-vscode',
		category: 'editor',
		label: 'VS Code workspace',
		description:
			'Shared settings.json (merged, not clobbered) plus an extensions.json generated from the units you picked.',
		// settings.json's lint keys (default formatter, fix-on-save) depend on which
		// lint unit resolved, so applyVscodeSettings fills them in once the set is known.
		files: [
			{ src: 'opt-in/vscode/settings.json', dest: '.vscode/settings.json', mode: 'merge-json' },
			// No extensions.json here — it's generated at write time from the union
			// of recommendedExtensions across the selected units (see
			// install/vscode-extensions.ts), so it tracks the real selection instead
			// of a static blob. opt-vscode adds none of its own, so with nothing else
			// picked it degrades to an empty recommendation set rather than looping
			// back on itself.
		],
	},
	{
		id: 'opt-ci-github',
		category: 'ci',
		label: 'GitHub Actions CI',
		description:
			'Runs install, lint, typecheck, and test on push and PR via GitHub Actions (pnpm).',
		files: [{ src: 'opt-in/ci-github/ci.yml', dest: '.github/workflows/ci.yml' }],
		// The shipped workflow calls pnpm lint / typecheck / test by name, so it
		// only passes on a fresh scaffold if those scripts exist — pull in the units
		// that define them. The lint unit isn't here: either one serves, so it comes
		// from IMPLIES_ONE_OF below, and the lint unit drags in typescript itself.
		// core-node-version writes the packageManager field pnpm/action-setup reads.
		implies: ['core-vitest', 'core-node-version'],
	},
	// opt-agents and opt-renovate from the original write-up are deferred (see
	// issue #22): opt-agents would push a whole working-memory framework, and
	// opt-renovate has no in-repo source yet. Each deserves its own issue.
	{
		id: 'opt-monorepo',
		category: 'monorepo',
		label: 'pnpm workspace + Turbo',
		description:
			'Workspace yaml with build-script approvals for esbuild/sharp/unrs-resolver (pnpm 10 and 11) and a turbo.json baseline.',
		gitignore: ['.turbo/'],
		files: [
			{ src: 'opt-in/monorepo/pnpm-workspace.yaml', dest: 'pnpm-workspace.yaml' },
			{ src: 'opt-in/monorepo/turbo.json', dest: 'turbo.json' },
		],
		devDependencies: {
			turbo: '2.11.17',
		},
	},
];

// Options whose choices are major lines of one package. A non-default choice is
// held to its major (outdated, bump-pins, --latest), and a project's declared
// major picks the choice when nothing recorded one.
export const LINE_OPTIONS: readonly string[] = ['typescriptLine'];

export const OPTION_COUPLINGS: OptionCoupling[] = [
	{
		key: 'typescriptLine',
		when: 'core-eslint',
		allowed: ['6'],
		default: '6',
		reason:
			"typescript-eslint can't load TypeScript 7. Use core-typescript:6, or core-oxlint instead of core-eslint",
	},
];

// opt-ci-github's workflow runs `pnpm lint`, so it needs a lint unit, but either one
// does. core-oxlint is the default; a set that already has core-eslint keeps it.
export const IMPLIES_ONE_OF: ImpliesOneOf[] = [
	{ unit: 'opt-ci-github', anyOf: ['core-eslint', 'core-oxlint'], fallback: 'core-oxlint' },
];
