import { cost, weeksText, type Plan } from '@clarityai/shared/plan';
import type { Item, Kind, Project } from '@clarityai/shared/types';
import { day, PRIORITIES, releaseName, RELEASES, SIZES, speaker, workOf } from './names';

/** A short status update to paste into an email. */
export function summaryText(p: Project, now: Plan): string {
  const work = workOf(p);
  return [
    `${p.name}, ${p.company}`, '',
    `This release: ${weeksText(now.weeks)}, $${now.cost}k of $${p.limits.budget}k.`,
    ...(now.problems.length ? ['Needs a decision:', ...now.problems.map((x) => `- ${x.text}`)] : ['It fits the budget, the deadline and the rules.']),
    ...RELEASES.flatMap((r) => { const list = work.filter((i) => i.release === r.id); return ['', `${r.name}:`, ...(list.length ? list.map((i) => `- ${i.title}`) : ['- Nothing yet'])]; }),
  ].join('\n');
}

/** Tab-separated rows, which spreadsheets turn into a table. */
export function tableText(p: Project): string {
  const title = (id: string) => p.items.find((i) => i.id === id)?.title ?? '';
  const rows = workOf(p).map((i) => [i.title, releaseName(i.release), SIZES[i.size], i.team, `$${cost(i, p.limits)}k`, i.needs.map(title).join('; '), i.rule, speaker(p, i), i.quote]);
  return [['Summary', 'Release', 'Size', 'Team', 'Cost', 'Needs first', 'Rule', 'Said by', 'Quote'], ...rows].map((r) => r.map((c) => c.replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
}

/** A cell for a CSV file. A leading = + - or @ would run as a formula in a spreadsheet, so it is made plain text. */
const cell = (c: string) => `"${(/^[=+\-@\t]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;
export const csvText = (p: Project) => `\uFEFF${tableText(p).split('\n').map((r) => r.split('\t').map(cell).join(',')).join('\r\n')}`;

const openItems = (p: Project, kind: Kind) => p.items.filter((i) => i.kind === kind && i.status === 'accepted' && !i.done);
const bullets = (list: string[], none: string) => (list.length ? list.map((t) => `- ${t}`) : [`- ${none}`]);
const promise = (i: Item) => `${i.title}${i.due ? `, due ${i.due}` : ''}`;

/** What the next meeting has to settle. */
export function agendaText(p: Project, now: Plan): string {
  const review = p.items.filter((i) => i.status === 'review');
  return [
    `Agenda: ${p.name}`, '',
    '1. Decisions we need', ...bullets(now.problems.map((x) => x.text), 'None. The release fits its limits'), '',
    '2. Questions without an answer', ...bullets(openItems(p, 'question').map((i) => i.title), 'None'), '',
    '3. Risks', ...bullets(openItems(p, 'risk').map((i) => i.title), 'None'), '',
    '4. Promises from last time', ...bullets(openItems(p, 'action').map((i) => `${i.who || 'No owner yet'}: ${promise(i)}`), 'None'),
    ...(review.length ? ['', '5. Please confirm', ...review.map((i) => `- ${i.title}`)] : []),
  ].join('\n');
}

/** Who owes what, one block for each person, ready to paste into messages. */
export function followUpText(p: Project): string {
  const people = new Map<string, Item[]>();
  for (const i of openItems(p, 'action')) people.set(i.who || 'No owner yet', [...(people.get(i.who || 'No owner yet') ?? []), i]);
  return people.size ? [...people].map(([who, list]) => [who, ...list.map((i) => `- ${promise(i)}`)].join('\n')).join('\n\n') : 'Nobody owes anything right now.';
}

/** The requirements as a document, with the words behind each one. */
export function documentText(p: Project, now: Plan): string {
  const source = (i: Item) => (i.quote ? `  > ${i.quote}\n  > ${speaker(p, i)}, ${p.meetings[i.meeting]?.title ?? ''}, ${p.meetings[i.meeting] ? day(p.meetings[i.meeting].date) : ''}` : '  Added by hand');
  const title = (id: string) => p.items.find((i) => i.id === id)?.title ?? '';
  const part = (name: string, kind: Kind) => { const list = p.items.filter((i) => i.kind === kind && i.status === 'accepted'); return list.length ? ['', `## ${name}`, '', ...list.map((i) => `- ${i.done ? 'Done: ' : ''}${kind === 'action' && i.who ? `${i.who}: ` : ''}${promise(i)}\n${source(i)}`)] : []; };
  return [
    `# ${p.name}`, '', [p.company, p.industry].filter(Boolean).join(', '), '',
    `This release takes ${weeksText(now.weeks)} of ${p.limits.weeks} and costs $${now.cost}k of $${p.limits.budget}k. ${now.problems.length ? `Open problems: ${now.problems.map((x) => x.text).join('. ')}.` : 'It fits the budget, the deadline and the rules.'}`,
    ...RELEASES.flatMap((r) => { const list = workOf(p).filter((i) => i.release === r.id); return list.length ? ['', `## ${r.name}`, '', ...list.map((i) => [`- **${i.title}**`, `  ${[i.priority && PRIORITIES[i.priority], SIZES[i.size], i.team, `$${cost(i, p.limits)}k`, i.rule && `Rule: ${i.rule}`, i.needs.length && `Needs first: ${i.needs.map(title).join(', ')}`].filter(Boolean).join('. ')}`, source(i)].join('\n'))] : []; }),
    ...part('Decisions', 'decision'), ...part('To do', 'action'), ...part('Questions', 'question'), ...part('Risks', 'risk'),
    ...(Object.keys(p.terms).length ? ['', '## Terms', '', ...Object.entries(p.terms).map(([t, m]) => `- **${t}**: ${m}`)] : []),
    '', 'Sizes are rough estimates in weeks of work for one person: small 2, medium 5, large 9, huge 16.', '',
  ].join('\n');
}
