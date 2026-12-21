import type { AnyUnit } from './types';

// .gitignore is the union of every selected unit's `gitignore` lines, so a tool's
// output dir is ignored only when the tool is installed. The op stays
// append-if-missing: a user's own lines survive `update`, and a dropped unit's
// lines are left behind rather than clobbered.
export const GITIGNORE_UNIT_ID = 'core-gitignore';
export const GITIGNORE_DEST = '.gitignore';

export function buildGitignore(selected: ReadonlySet<string>, units: readonly AnyUnit[]): string {
	// core-gitignore leads so its baseline lines head the file; `units` order
	// keeps the output stable across runs regardless of selection order.
	const ordered = [
		...units.filter((u) => u.id === GITIGNORE_UNIT_ID),
		...units.filter((u) => u.id !== GITIGNORE_UNIT_ID && selected.has(u.id)),
	];
	const lines = new Set(ordered.flatMap((u) => u.gitignore ?? []));
	return `${[...lines].join('\n')}\n`;
}

export function applyGitignore(
	unit: AnyUnit,
	selected: ReadonlySet<string>,
	units: readonly AnyUnit[],
): AnyUnit {
	if (unit.id !== GITIGNORE_UNIT_ID) return unit;
	const content = buildGitignore(selected, units);
	return {
		...unit,
		files: unit.files.map((op) => (op.dest === GITIGNORE_DEST ? { ...op, content } : op)),
	};
}
