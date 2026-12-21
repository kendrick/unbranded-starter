import type { AnyUnit } from './types';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PKG_ROOT } from '../util/paths';
import { UNITS } from './index';
import { findPinDrift } from './pin-drift';

// This repo scaffolds config it also runs on itself: every manifest pin names
// a devDependency version this repo's own tooling should be exercising. When
// the two drift by a major, the scaffolded projects are running code this repo
// never tests against, and the dogfooding claim goes silent. pnpm's strict
// node_modules layout means only direct dependencies resolve at the root, so
// a pin with no installed package here is simply not one of this repo's own
// devDependencies—not a drift.
function installedVersion(name: string): string | undefined {
	const p = join(PKG_ROOT, 'node_modules', name, 'package.json');
	return existsSync(p)
		? (JSON.parse(readFileSync(p, 'utf-8')) as { version?: string }).version
		: undefined;
}

const tsUnit: AnyUnit = {
	id: 'core-typescript',
	category: 'types',
	label: '',
	description: '',
	files: [],
	options: [
		{
			key: 'typescriptLine',
			label: '',
			default: '7',
			choices: [
				{ value: '7', label: '', devDependencies: { typescript: '7.0.2' } },
				{ value: '6', label: '', devDependencies: { typescript: '6.0.3' } },
			],
		},
	],
};

describe("manifest pins match this repo's own installed majors", () => {
	it('every exact manifest pin resolves to the same major as node_modules, on some line', () => {
		expect(findPinDrift(UNITS, installedVersion)).toEqual([]);
	});

	it('accepts a package whose installed major matches either of its lines', () => {
		expect(findPinDrift([tsUnit], () => '6.0.3')).toEqual([]);
		expect(findPinDrift([tsUnit], () => '7.0.2')).toEqual([]);
	});

	it('reports a package whose installed major matches neither line', () => {
		expect(findPinDrift([tsUnit], () => '5.9.3')).toEqual([
			'typescript: manifest pins 7.0.2 or 6.0.3, node_modules has 5.9.3',
		]);
	});

	it("reports the real manifest's typescript when the install matches neither of its lines", () => {
		// Checked against UNITS, not the fixture, so a dropped line or a line moved to
		// another major fails here. The regex matches majors only, because the weekly
		// bump moves exact versions and an exact string failed CI on every TS bump (#290).
		const drift = findPinDrift(UNITS, (name) => (name === 'typescript' ? '5.9.3' : undefined));
		expect(drift).toHaveLength(1);
		expect(drift[0]).toMatch(
			/^typescript: manifest pins 7\.\d+\.\d+ or 6\.\d+\.\d+, node_modules has 5\.9\.3$/,
		);
	});

	it("skips ranges and packages this repo doesn't install", () => {
		const unit: AnyUnit = {
			id: 'x',
			category: 'types',
			label: '',
			description: '',
			files: [],
			devDependencies: { a: '^1.0.0', b: '2.0.0' },
		};
		expect(findPinDrift([unit], (name) => (name === 'a' ? '9.0.0' : undefined))).toEqual([]);
	});

	it('checks dependencies and option-choice pins, not only devDependencies', () => {
		const unit: AnyUnit = {
			id: 'x',
			category: 'types',
			label: '',
			description: '',
			files: [],
			dependencies: { d: '1.0.0' },
			options: [
				{
					key: 'k',
					label: '',
					default: 'c',
					choices: [{ value: 'c', label: '', devDependencies: { e: '2.0.0' } }],
				},
			],
		};
		expect(findPinDrift([unit], () => '9.0.0')).toEqual([
			'd: manifest pins 1.0.0, node_modules has 9.0.0',
			'e: manifest pins 2.0.0, node_modules has 9.0.0',
		]);
	});
});
