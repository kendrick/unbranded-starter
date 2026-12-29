import type { AnyUnit } from './types';
import { describe, expect, it } from 'vitest';
import {
	applyGitignore,
	buildGitignore,
	GITIGNORE_DEST,
	GITIGNORE_UNIT_ID,
	withTrackedGitignore,
} from './gitignore';

const unit = (id: string, gitignore?: string[]): AnyUnit => ({
	id,
	category: 'git',
	label: '',
	description: '',
	files: [],
	...(gitignore ? { gitignore } : {}),
});

const core = unit(GITIGNORE_UNIT_ID, ['node_modules/', '.env']);
const vitest = unit('core-vitest', ['coverage/']);
const astro = unit('core-astro', ['dist/', '.astro/']);
const plain = unit('opt-plain');
const units = [core, vitest, astro, plain];

describe('buildGitignore', () => {
	it('unions the declared lines, core-gitignore first then units order', () => {
		const out = buildGitignore(new Set([GITIGNORE_UNIT_ID, 'core-vitest', 'core-astro']), units);
		expect(out).toBe('node_modules/\n.env\ncoverage/\ndist/\n.astro/\n');
	});

	it('drops exactly the lines of an unselected unit', () => {
		const out = buildGitignore(new Set([GITIGNORE_UNIT_ID, 'core-astro']), units);
		expect(out).toBe('node_modules/\n.env\ndist/\n.astro/\n');
	});

	it('is byte-identical when a selected unit declares no gitignore', () => {
		const base = buildGitignore(new Set([GITIGNORE_UNIT_ID, 'core-vitest']), units);
		const withPlain = buildGitignore(
			new Set([GITIGNORE_UNIT_ID, 'core-vitest', 'opt-plain']),
			units,
		);
		expect(withPlain).toBe(base);
	});

	it('dedupes a line declared by several units', () => {
		const a = unit('a', ['dist/', 'x/']);
		const b = unit('b', ['x/', 'dist/', 'y/']);
		const out = buildGitignore(new Set(['a', 'b']), [core, a, b]);
		expect(out).toBe('node_modules/\n.env\ndist/\nx/\ny/\n');
	});
});

describe('applyGitignore', () => {
	const withOp: AnyUnit = {
		...core,
		files: [{ content: '', dest: GITIGNORE_DEST, mode: 'append-if-missing' }],
	};

	it('replaces the .gitignore op content and keeps its mode', () => {
		const out = applyGitignore(withOp, new Set([GITIGNORE_UNIT_ID, 'core-vitest']), [
			withOp,
			vitest,
		]);
		expect(out.files).toEqual([
			{
				content: 'node_modules/\n.env\ncoverage/\n',
				dest: GITIGNORE_DEST,
				mode: 'append-if-missing',
			},
		]);
	});

	it('returns every other unit unchanged', () => {
		expect(applyGitignore(vitest, new Set(['core-vitest']), units)).toBe(vitest);
	});
});

describe('withTrackedGitignore', () => {
	const tracked = [GITIGNORE_UNIT_ID];

	it('adds a tracked core-gitignore when a selected unit declares lines', () => {
		expect(withTrackedGitignore([vitest], tracked, units)).toEqual([vitest, core]);
	});

	it.each([
		['core-gitignore is not tracked', [vitest], []],
		['no selected unit declares lines', [plain], tracked],
		['core-gitignore is already selected', [core, vitest], tracked],
	])('leaves the selection alone when %s', (_, selected, ids) => {
		expect(withTrackedGitignore(selected, ids, units)).toEqual(selected);
	});
});
