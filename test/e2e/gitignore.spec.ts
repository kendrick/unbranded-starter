import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PKG_ROOT } from '../../src/util/paths';

// #281: core-gitignore writes .gitignore through the applyGitignore generator in
// append-if-missing mode. Driven through a real `--config` run so the generator,
// the append merge, state attribution, and the diff replay are covered together.
const CLI = join(PKG_ROOT, 'dist/cli.js');

// The #281 repro selection: each unit contributes at least one declared line.
const REPRO = ['core-gitignore', 'core-typescript', 'core-vitest', 'opt-playwright'];
const PLAYWRIGHT_LINES = ['test-results/', 'playwright-report/', 'blob-report/'];
const ALL_LINES = ['node_modules/', '*.tsbuildinfo', 'coverage/', ...PLAYWRIGHT_LINES];

function writeJson(path: string, obj: unknown): void {
	writeFileSync(path, JSON.stringify(obj, null, 2));
}

function run(tmp: string, args: string[]) {
	return spawnSync('node', [CLI, ...args], { cwd: tmp, encoding: 'utf-8' });
}

// pm:null skips install, so a scaffold run is offline and fast. --config skips
// the Apply confirm, so no stdin is needed. package.json is only seeded when
// absent so a second run can re-apply over the first.
function scaffold(tmp: string, units: string[]): void {
	try {
		readFileSync(join(tmp, 'package.json'));
	} catch {
		writeJson(join(tmp, 'package.json'), { name: 'gitignore-e2e', version: '0.0.0' });
	}
	writeJson(join(tmp, 'recipe.json'), {
		units,
		pm: null,
		onConflict: 'overwrite',
		postInstall: 'none',
	});
	const result = run(tmp, ['--config', 'recipe.json']);
	expect(result.status, `stderr: ${result.stderr}`).toBe(0);
}

function lines(tmp: string): string[] {
	return readFileSync(join(tmp, '.gitignore'), 'utf-8').split('\n').filter(Boolean);
}

function diffJson(tmp: string): { status: number | null; out: { drift: boolean } } {
	const result = run(tmp, ['diff', '--json']);
	return { status: result.status, out: JSON.parse(result.stdout) };
}

describe('core-gitignore (e2e, #281)', () => {
	let tmp: string;

	beforeEach(() => {
		tmp = mkdtempSync(join(tmpdir(), 'unbranded-e2e-gitignore-'));
	});

	afterEach(() => {
		rmSync(tmp, { recursive: true, force: true });
	});

	it('writes every declared line for the repro units', () => {
		scaffold(tmp, REPRO);
		const written = lines(tmp);
		for (const line of ALL_LINES) expect(written).toContain(line);
	});

	it('omits opt-playwright lines when it is not selected', () => {
		scaffold(
			tmp,
			REPRO.filter((id) => id !== 'opt-playwright'),
		);
		const written = lines(tmp);
		for (const line of PLAYWRIGHT_LINES) expect(written).not.toContain(line);
		expect(written).toContain('coverage/');
	});

	it('is byte-identical with and without core-editorconfig', () => {
		scaffold(tmp, REPRO);
		const without = readFileSync(join(tmp, '.gitignore'), 'utf-8');
		rmSync(join(tmp, '.gitignore'));

		scaffold(tmp, [...REPRO, 'core-editorconfig']);
		expect(readFileSync(join(tmp, '.gitignore'), 'utf-8')).toBe(without);
	});

	it('keeps a pre-existing .gitignore and lists each declared line once', () => {
		writeFileSync(join(tmp, '.gitignore'), '.env\nnode_modules/\n');
		scaffold(tmp, REPRO);
		const written = lines(tmp);
		expect(written).toContain('.env');
		for (const line of ALL_LINES) expect(written.filter((l) => l === line)).toHaveLength(1);
	});

	it('records core-gitignore as the owner with append-if-missing mode', () => {
		scaffold(tmp, REPRO);
		const state = JSON.parse(readFileSync(join(tmp, '.unbranded.json'), 'utf-8')) as {
			attribution: Record<string, string>;
			modes: Record<string, string>;
		};
		expect(state.attribution['.gitignore']).toBe('core-gitignore');
		expect(state.modes['.gitignore']).toBe('append-if-missing');
	});

	it('diff --json exits 0 after the scaffold', () => {
		scaffold(tmp, REPRO);
		const { status, out } = diffJson(tmp);
		expect(status).toBe(0);
		expect(out.drift).toBe(false);
	});

	it('appends opt-playwright lines on a later run and diff stays clean', () => {
		const base = REPRO.filter((id) => id !== 'opt-playwright');
		scaffold(tmp, base);
		for (const line of PLAYWRIGHT_LINES) expect(lines(tmp)).not.toContain(line);

		scaffold(tmp, REPRO);
		const written = lines(tmp);
		for (const line of ALL_LINES) expect(written.filter((l) => l === line)).toHaveLength(1);
		expect(diffJson(tmp).status).toBe(0);
	});

	// A later run that names only the new unit still owes its lines.
	it('adds the lines when a later run selects only opt-playwright', () => {
		scaffold(tmp, ['core-gitignore', 'core-typescript']);

		writeJson(join(tmp, 'recipe.json'), {
			units: ['opt-playwright'],
			pm: null,
			onConflict: 'overwrite',
			postInstall: 'none',
		});
		const dry = run(tmp, ['--config', 'recipe.json', '--dry-run', '--json']);
		const plan = JSON.parse(dry.stdout) as { files: { path: string; action: string }[] };
		expect(plan.files).toContainEqual({ path: '.gitignore', action: 'append' });

		scaffold(tmp, ['opt-playwright']);
		expect(lines(tmp)).toEqual(['node_modules/', '*.tsbuildinfo', ...PLAYWRIGHT_LINES]);
		expect(diffJson(tmp)).toMatchObject({ status: 0, out: { drift: false } });
	});

	it('lists .gitignore in the --dry-run --json plan', () => {
		writeJson(join(tmp, 'package.json'), { name: 'gitignore-e2e', version: '0.0.0' });
		writeJson(join(tmp, 'recipe.json'), {
			units: REPRO,
			pm: null,
			onConflict: 'overwrite',
			postInstall: 'none',
		});
		const result = run(tmp, ['--config', 'recipe.json', '--dry-run', '--json']);
		expect(result.status, `stderr: ${result.stderr}`).toBe(0);
		const plan = JSON.parse(result.stdout) as { files: { path: string }[] };
		expect(plan.files.map((f) => f.path)).toContain('.gitignore');
	});
});
