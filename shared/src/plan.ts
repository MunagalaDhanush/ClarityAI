import type { Item, Limits, Release, Size, Team } from './types.js';

/** Person-weeks for each size. One person-week is one person working for one week. */
export const EFFORT: Record<Size, number> = { S: 2, M: 5, L: 9, XL: 16 };
export const cost = (item: Item, limits: Limits) => EFFORT[item.size] * limits.rate + item.extra;

export type Slot = { start: number; end: number };
export type Problem = { kind: 'budget' | 'weeks' | 'needs' | 'rule'; text: string; items: string[] };
export type Plan = { cost: number; weeks: number; slots: Map<string, Slot>; chain: Set<string>; rules: { met: number; total: number }; problems: Problem[] };

export const round = (n: number) => Math.round(n * 10) / 10;
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const weeksText = (n: number) => count(round(n), 'week');

/**
 * Work out one release. Each team does one item at a time with all its people, in an order that respects
 * what an item needs first. `late` adds weeks to an item, for "what if this takes longer".
 */
export function plan(all: Item[], limits: Limits, late: Record<string, number> = {}): Plan {
  const wanted = all.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
  const items = wanted.filter((i) => i.release === 'now');
  const inside = new Map(items.map((i) => [i.id, i]));
  const length = (i: Item) => EFFORT[i.size] / limits.people[i.team] + (late[i.id] ?? 0);

  // Work with the most waiting behind it goes first.
  const behind = new Map<string, number>();
  const tail = (i: Item, path: string[] = []): number => {
    if (behind.has(i.id)) return behind.get(i.id)!;
    if (path.includes(i.id)) return 0;
    const n = length(i) + Math.max(0, ...items.filter((o) => o.needs.includes(i.id)).map((o) => tail(o, [...path, i.id])));
    behind.set(i.id, n);
    return n;
  };
  const slots = new Map<string, Slot>(), cause = new Map<string, string>();
  const free: Record<Team, number> = { Technology: 0, Compliance: 0, Operations: 0 };
  const last: Partial<Record<Team, string>> = {};
  const waiting = [...items].sort((a, b) => tail(b) - tail(a));
  while (waiting.length) {
    const ready = waiting.filter((i) => i.needs.every((n) => !inside.has(n) || slots.has(n)));
    const options = (ready.length ? ready : waiting).map((i) => {
      const first = i.needs.map((n) => slots.get(n)?.end ?? 0);
      return { i, start: Math.max(free[i.team], ...first), first };
    });
    // Whatever can start soonest goes next, so nobody waits while there is work to do.
    const { i, start, first } = options.reduce((best, o) => (o.start < best.start - 1e-9 ? o : best));
    slots.set(i.id, { start, end: start + length(i) });
    const blocker = i.needs[first.findIndex((e) => Math.abs(e - start) < 1e-9)];
    const from = start > 0 ? (blocker ?? last[i.team]) : undefined;
    if (from) cause.set(i.id, from);
    free[i.team] = start + length(i);
    last[i.team] = i.id;
    waiting.splice(waiting.indexOf(i), 1);
  }
  const weeks = Math.max(0, ...[...slots.values()].map((s) => s.end));
  const chain = new Set<string>();
  for (let id = [...slots].find(([, s]) => s.end === weeks)?.[0]; id && !chain.has(id); id = cause.get(id)) chain.add(id);

  const total = items.reduce((n, i) => n + cost(i, limits), 0);
  const rules = wanted.filter((i) => i.rule);
  const problems: Problem[] = [];
  if (total > limits.budget) problems.push({ kind: 'budget', text: `$${total - limits.budget}k over budget`, items: [] });
  if (weeks > limits.weeks + 1e-9) problems.push({ kind: 'weeks', text: `${weeksText(weeks - limits.weeks)} past the deadline`, items: [...chain] });
  for (const i of items) for (const n of i.needs) if (!inside.has(n)) {
    const first = all.find((o) => o.id === n);
    if (first) problems.push({ kind: 'needs', text: `“${i.title}” needs “${first.title}” first`, items: [i.id, n] });
  }
  for (const i of rules) if (!inside.has(i.id) && ruleApplies(i, inside, all)) problems.push({ kind: 'rule', text: `${i.rule} is not covered without “${i.title}”`, items: [i.id] });
  return { cost: total, weeks, slots, chain, rules: { met: rules.length - problems.filter((p) => p.kind === 'rule').length, total: rules.length }, problems };
}

/** A rule matters once the thing it protects is in the release, or when it stands on its own. */
function ruleApplies(rule: Item, inside: Map<string, Item>, all: Item[]) {
  const known = rule.needs.filter((n) => all.some((i) => i.id === n));
  return inside.size > 0 && (known.length === 0 || known.some((n) => inside.has(n)));
}

export const move = (items: Item[], id: string, release: Release) => items.map((i) => (i.id === id ? { ...i, release } : i));

/** What one move changes, in plain words. */
export function effect(items: Item[], limits: Limits, id: string, to: Release, late: Record<string, number> = {}): { text: string; after: Plan } {
  const before = plan(items, limits, late), after = plan(move(items, id, to), limits, late);
  const money = after.cost - before.cost, time = round(after.weeks - before.weeks);
  const parts = [
    money && `$${Math.abs(money)}k ${money > 0 ? 'more' : 'less'}`,
    time && `${weeksText(Math.abs(time))} ${time > 0 ? 'longer' : 'sooner'}`,
  ].filter(Boolean);
  const fresh = after.problems.filter((p) => !before.problems.some((b) => b.text === p.text));
  const gone = before.problems.length > 0 && after.problems.length === 0;
  const text = [parts.join(', ') || 'No change to cost or time', ...fresh.map((p) => p.text), gone && 'Everything fits again'].filter(Boolean).join('. ');
  return { text: `${text}.`, after };
}

export type Fix = { id: string; to: Release; label: string; text: string };
/** How far over the limits a plan is, as a share of each limit. */
const excess = (p: Plan, l: Limits) => Math.max(0, p.cost / l.budget - 1) + Math.max(0, p.weeks / l.weeks - 1);
/** Single moves that leave fewer problems, or a smaller overrun, best first. Every one is tried and recalculated. */
export function fixes(items: Item[], limits: Limits, late: Record<string, number> = {}): Fix[] {
  const now = plan(items, limits, late);
  if (!now.problems.length) return [];
  return items
    .filter((i) => i.kind === 'requirement' && i.status === 'accepted')
    .map((i) => {
      const to: Release = i.release === 'now' ? 'next' : 'now';
      const { after, text } = effect(items, limits, i.id, to, late);
      // Never offer a fix that breaks a rule or leaves work without what it needs.
      const breaks = after.problems.some((p) => (p.kind === 'rule' || p.kind === 'needs') && !now.problems.some((n) => n.text === p.text));
      return { breaks, fix: { id: i.id, to, label: `${to === 'now' ? 'Bring in' : 'Move out'} “${i.title}”`, text }, left: after.problems.length, over: excess(after, limits), cost: cost(i, limits) };
    })
    .filter((o) => !o.breaks && (o.left < now.problems.length || (o.left === now.problems.length && o.over < excess(now, limits) - 1e-6)))
    .sort((a, b) => a.left - b.left || a.over - b.over || a.cost - b.cost)
    .slice(0, 3)
    .map((o) => o.fix);
}

/** Everything that waits for an item, directly or through something else. */
export function after(items: Item[], id: string): Set<string> {
  const found = new Set<string>();
  const visit = (from: string) => { for (const i of items) if (i.needs.includes(from) && !found.has(i.id)) { found.add(i.id); visit(i.id); } };
  visit(id);
  return found;
}
