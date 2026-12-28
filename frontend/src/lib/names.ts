import { round, type Slot } from '@clarityai/shared/plan';
import type { Item, Kind, Priority, Project, Release, Size } from '@clarityai/shared/types';

/** The words the interface uses for the values in the data. */
export const RELEASES: { id: Release; name: string }[] = [{ id: 'now', name: 'This release' }, { id: 'next', name: 'Next release' }, { id: 'later', name: 'Later' }];
export const releaseName = (r: Release) => RELEASES.find((c) => c.id === r)!.name;
export const SIZES: Record<Size, string> = { S: 'Small', M: 'Medium', L: 'Large', XL: 'Huge' };
export const PRIORITIES: Record<Priority, string> = { must: 'Must have', should: 'Should have', could: 'Could wait' };
export const KINDS: Record<Kind, string> = { requirement: 'Requirement', decision: 'Decision', action: 'To-do', question: 'Question', risk: 'Risk' };

export const day = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
export const speaker = (p: Project, i: Item) => p.meetings[i.meeting]?.lines.find((l) => l.number === i.line)?.speaker ?? '';
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const when = ({ start, end }: Slot) => {
  const a = Math.floor(round(start)) + 1, b = Math.max(a, Math.ceil(round(end)));
  return a === b ? `week ${a}` : `weeks ${a} to ${b}`;
};
/** Accepted work that can be planned. */
export const workOf = (p: Project) => p.items.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
