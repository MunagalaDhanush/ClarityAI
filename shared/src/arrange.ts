import { cost, plan, type Plan } from './plan.js';
import type { Item, Limits, Meeting, Priority, Release, Size, Team } from './types.js';

export type Judgement = { id: string; priority: Priority; why: string; meeting: number; line: number; quote: string; size?: Size; team?: Team; needs?: string[] };
export type Patch = Partial<Pick<Item, 'release' | 'size' | 'team' | 'needs' | 'priority'>>;
export type Change = { id: string; patch: Patch; judged: Judgement };

const MUST = /\b(?:must|can(?:'|’)t skip|cannot skip|has to|have to|before anyone|required|by law|legally|first release|not optional|fine us|non-negotiable)\b/i;
const COULD = /\b(?:nice to have|later|phase two|someday|some day|park (?:it|that)|not now|can wait|if there(?:'|’)s time)\b/i;

/** How important each piece of work is, from rules and signal phrases alone. */
export function judgeByWords(items: Item[], meetings: Meeting[]): Judgement[] {
  return items.map((i) => {
    const text = meetings[i.meeting]?.lines.find((l) => l.number === i.line)?.text ?? i.quote;
    const sign = (cue: RegExp) => cue.exec(text)?.[0];
    const base = { id: i.id, meeting: i.meeting, line: i.line, quote: i.quote };
    if (i.rule) return { ...base, priority: 'must', why: `It covers a rule: ${i.rule}` };
    if (sign(MUST)) return { ...base, priority: 'must', why: `Someone said “${sign(MUST)}”` };
    if (sign(COULD)) return { ...base, priority: 'could', why: `Someone said “${sign(COULD)}”` };
    return { ...base, priority: 'should', why: 'Asked for, without a sign that it is urgent' };
  });
}

const VALUE: Record<Priority, number> = { must: 100, should: 10, could: 1 };
export const apply = (items: Item[], changes: Change[]) => items.map((i) => { const c = changes.find((x) => x.id === i.id); return c ? { ...i, ...c.patch } : i; });

/** Would these needs go round in a circle? */
function circular(items: Item[], id: string, needs: string[]) {
  const seen = new Set<string>();
  const reaches = (from: string): boolean => { if (from === id) return true; if (seen.has(from)) return false; seen.add(from); return (items.find((i) => i.id === from)?.needs ?? []).some(reaches); };
  return needs.some(reaches);
}

/**
 * Find a release that holds the most important work and still fits every limit. The judgements say what matters.
 * The planning engine checks every step, so a suggestion never breaks a limit. A priority that a person set always wins.
 */
export function arrange(all: Item[], limits: Limits, judged: Judgement[], late: Record<string, number> = {}): { changes: Change[]; before: Plan; after: Plan; left: string[] } {
  const by = new Map(judged.map((j) => [j.id, j]));
  let items = all.map((i) => ({ ...i }));
  for (const i of items) {
    const j = by.get(i.id);
    if (!j) continue;
    if (j.size) i.size = j.size;
    if (j.team) i.team = j.team;
    const needs = (j.needs ?? []).filter((n) => n !== i.id && !i.needs.includes(n) && items.some((o) => o.id === n && o.kind === 'requirement' && o.status === 'accepted'));
    if (needs.length && !circular(items, i.id, needs)) i.needs = [...i.needs, ...needs];
  }
  const work = items.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
  const rank = (i: Item): Priority => (i.rule ? 'must' : i.priority ?? by.get(i.id)?.priority ?? 'should');
  const put = (chosen: Set<string>) => items.map((i) => (work.some((w) => w.id === i.id) ? { ...i, release: (chosen.has(i.id) ? 'now' : rank(i) === 'could' ? 'later' : 'next') as Release } : i));
  /** An item, all it needs, and the rules that protect any of it. */
  const withNeeds = (id: string, set: Set<string>) => {
    const next = new Set(set), visit = (x: string) => {
      if (next.has(x)) return;
      const item = work.find((w) => w.id === x);
      if (!item) return;
      next.add(x); item.needs.forEach(visit);
      work.filter((r) => r.rule && r.needs.includes(x)).forEach((r) => visit(r.id));
    };
    visit(id);
    return next;
  };
  const fits = (set: Set<string>) => !plan(put(set), limits, late).problems.some((p) => p.kind === 'budget' || p.kind === 'weeks' || p.kind === 'needs');
  // A rule that protects other work comes in together with that work, so it is no goal of its own.
  const goal = (i: Item) => (i.rule && i.needs.some((n) => work.some((w) => w.id === n)) ? 0 : VALUE[rank(i)]);
  // Work already in the release goes first among equals, so the plan changes no more than it has to.
  const order = [...work].sort((a, b) => goal(b) - goal(a) || Number(b.release === 'now') - Number(a.release === 'now') || cost(a, limits) - cost(b, limits));
  let chosen = new Set<string>();
  for (const i of order) { const more = withNeeds(i.id, chosen); if (more.size > chosen.size && fits(more)) chosen = more; }
  const worth = (set: Set<string>) => work.reduce((n, i) => n + (set.has(i.id) ? goal(i) : 0), 0);
  const current = new Set(work.filter((i) => i.release === 'now').map((i) => i.id));
  if (!plan(put(current), limits, late).problems.length && worth(current) >= worth(chosen)) chosen = current;
  items = put(chosen);

  const changes = work.flatMap((w) => {
    const was = all.find((i) => i.id === w.id)!, is = items.find((i) => i.id === w.id)!, j = by.get(w.id);
    if (!j) return [];
    const patch: Patch = {};
    // Next or later is only a matter of order, so a move between those two is left alone.
    if (was.release !== is.release && (was.release === 'now' || is.release === 'now')) patch.release = is.release;
    if (was.size !== is.size) patch.size = is.size;
    if (was.team !== is.team) patch.team = is.team;
    if (is.needs.length !== was.needs.length) patch.needs = is.needs;
    if (!was.priority) patch.priority = rank(w);
    return Object.keys(patch).some((k) => k !== 'priority') ? [{ id: w.id, patch, judged: { ...j, priority: rank(w) } }] : [];
  });
  return { changes, before: plan(all, limits, late), after: plan(apply(all, changes), limits, late), left: order.filter((i) => goal(i) === VALUE.must && !chosen.has(i.id)).map((i) => i.id) };
}
