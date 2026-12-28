import { cost, weeksText, type Plan } from '@clarityai/shared/plan';
import type { Project } from '@clarityai/shared/types';
import { releaseName, RELEASES, SIZES, speaker, workOf } from './names';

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
