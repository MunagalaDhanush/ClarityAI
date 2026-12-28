import { cost, effect, fixes, plan, round, weeksText } from './plan.js';
import { unknown } from './read.js';
import { HELP } from './help.js';
import type { Item, PageName, Project } from './types.js';

type Work = Project & { late: Record<string, number> };
const RELEASE = { now: 'this release', next: 'the next release', later: 'later' };
const SIZE = { S: 'small', M: 'medium', L: 'large', XL: 'huge' };
const open = (p: Project, kind: string) => p.items.filter((i) => i.kind === kind && i.status === 'accepted' && !i.done);

/** A whole list, one entry on each line. The companion shows it as it is, because a model may leave someone out. */
const listOf = (all: Item[], name: string) => [`All ${name}, ${all.length} in total:`, ...all.slice(0, 40).map((i) => `- ${[i.who && `${i.who}:`, i.title].filter(Boolean).join(' ').slice(0, 85)}${i.due ? `, due ${i.due}` : ''}`), ...(all.length > 40 ? [`- and ${all.length - 40} more on the To do page`] : [])].join('\n');
export const isList = (fact: string) => /^All .+, \d+ in total:\n/.test(fact);
export const OWED = 'Who still owes something, and by when?';
/** Everyone who owes something. Read from the project, so it needs no AI. */
export const owed = (p: Project) => listOf(open(p, 'action'), 'open to-dos');

/** The state of a project in short sentences. The planning engine works out every number, so the AI only has to read them. */
export function facts(p: Work): string[] {
  const now = plan(p.items, p.limits, p.late), title = (id: string) => p.items.find((i) => i.id === id)?.title ?? id;
  const work = p.items.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
  const waiting = p.items.filter((i) => i.status === 'review');
  const list = (kind: string, name: string) => open(p, kind).map((i) => `${name}: ${i.title}${i.who ? `. Owner: ${i.who}` : ''}${i.due ? `. Due: ${i.due}` : ''}.`);
  const every = (kind: string, name: string) => { const all = open(p, kind); return all.length ? [listOf(all, name)] : []; };
  return [
    `This release takes ${weeksText(now.weeks)} of ${p.limits.weeks} and costs $${now.cost}k of $${p.limits.budget}k. ${now.problems.length ? 'It does not fit its limits.' : 'It fits the budget, the deadline and the rules.'}`,
    `${now.rules.met} of ${now.rules.total} rules are covered.`,
    `Team sizes: ${Object.entries(p.limits.people).map(([t, n]) => `${t} ${n}`).join(', ')}.`,
    ...now.problems.map((x) => `Problem: ${x.text}.`),
    ...fixes(p.items, p.limits, p.late).map((f) => `A move that helps: ${f.label}. ${f.text}`),
    ...(now.chain.size ? [`These decide the finish date: ${[...now.chain].reverse().map(title).join(', ')}.`] : []),
    ...[...now.chain].slice(0, 6).map((id) => `If “${title(id)}” takes 2 weeks longer, the release takes ${weeksText(plan(p.items, p.limits, { ...p.late, [id]: (p.late[id] ?? 0) + 2 }).weeks)}.`),
    ...work.map((i) => {
      const slot = now.slots.get(i.id);
      return `Work: “${i.title}” is in ${RELEASE[i.release]}, ${SIZE[i.size]}, ${i.team}, $${cost(i, p.limits)}k${slot ? `, from week ${round(slot.start)} to week ${round(slot.end)}` : ''}.${i.priority ? ` Priority: ${i.priority} have.` : ''}${i.needs.length ? ` Needs first: ${i.needs.map(title).join(', ')}.` : ''}${i.rule ? ` Rule: ${i.rule}.` : ''}`;
    }),
    ...work.filter((i) => i.release !== 'now').slice(0, 8).map((i) => `Bringing “${i.title}” into this release would mean: ${effect(p.items, p.limits, i.id, 'now', p.late).text}`),
    waiting.length ? `Waiting for review: ${waiting.map((i) => i.title).join('; ')}.` : 'No findings are waiting for review.',
    ...every('action', 'open to-dos'), ...every('question', 'open questions'), ...every('risk', 'risks'),
    ...list('action', 'To-do'), ...list('question', 'Open question'), ...list('risk', 'Risk'),
    ...p.items.filter((i) => i.kind === 'decision' && i.status === 'accepted').map((i) => `Decision: ${i.title}.`),
    ...Object.entries(p.terms).map(([t, m]) => `Term: ${t} means ${m}.`),
  ].map((f) => f.replace(/([?.])\.$/, '$1').slice(0, isList(f) ? 4_000 : 600)).slice(0, 220);
}

/** Questions worth asking on this page, for this project, now. Each one can be answered from the project or the help. */
export function questionsFor(p: Work | null, page: PageName): string[] {
  const help = HELP.filter((h) => h.pages.includes(page)).map((h) => h.question);
  if (!p?.meetings.length) return help.slice(0, 4);
  const now = plan(p.items, p.limits, p.late), last = p.meetings[p.meetings.length - 1];
  const work = p.items.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
  const slow = work.find((i) => now.chain.has(i.id)), outside = work.find((i) => i.release !== 'now');
  const question = open(p, 'question')[0], risk = open(p, 'risk')[0], waiting = p.items.filter((i) => i.status === 'review');
  const terms = [...new Set(p.meetings.flatMap((m) => unknown(m.lines, p.terms)))];
  const lists: Partial<Record<PageName, (string | false | undefined)[]>> = {
    overview: [now.problems.length > 0 && 'What is the best way to fix this release?', 'What should I do first today?', p.changes[0] && `What changed about ${p.changes[0].topic.toLowerCase()}?`, risk && 'What could go wrong with this release?', !now.problems.length && slow && 'What decides the finish date?'],
    meetings: [`What was decided in “${last.title}”?`, terms[0] && `What do people mean by ${terms[0]}?`, p.meetings.length > 1 && 'What changed between the meetings?', 'Who asked for what?'],
    review: [waiting.length > 0 && 'Which findings should I check first?', waiting[0] && `Why was “${waiting[0].title}” suggested?`],
    plan: [now.problems.length > 0 && 'What is the best way to fix this release?', slow && `What happens if “${slow.title}” takes 2 weeks longer?`, outside && `Can “${outside.title}” go into this release?`, now.rules.total > 0 && 'Which rules does this release cover?'],
    todo: [open(p, 'action').length > 0 && OWED, question && `What was said about “${question.title}”?`, risk && `How serious is “${risk.title}”?`],
  };
  return [...new Set([...(lists[page] ?? []).filter((q): q is string => !!q), ...help])].slice(0, 4);
}
