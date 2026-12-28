import type { Item, Meeting } from '@clarityai/shared/types';
import type { Work } from '../hooks/useWork';

const VERSION = 1;
export const backupText = (p: Work) => JSON.stringify({ app: 'ClarityAI', version: VERSION, project: p }, null, 1);

const text = (v: unknown, max = 500) => (typeof v === 'string' ? v.slice(0, max) : '');
const number = (v: unknown, or: number, least = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(least, v) : or);
const one = <T extends string>(v: unknown, all: readonly T[], or: T) => (all.includes(v as T) ? (v as T) : or);
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const pairs = (v: unknown) => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([, x]) => typeof x === 'string').map(([k, x]) => [k.slice(0, 60), text(x, 300)]));

/** Read a saved copy. The file may be damaged or edited, so every field is checked. Returns null when it is not a project. */
export function readBackup(raw: string): Work | null {
  let file: any;
  try { file = JSON.parse(raw); } catch { return null; }
  const p = file?.project;
  if (file?.app !== 'ClarityAI' || !p || !text(p.name)) return null;
  const meetings: Meeting[] = list(p.meetings).map((m) => ({ title: text(m.title, 200) || 'Untitled meeting', date: /^\d{4}-\d{2}-\d{2}$/.test(m.date) ? m.date : '2026-01-01', lines: list(m.lines).map((l, n) => ({ number: number(l.number, n + 1, 1), speaker: text(l.speaker, 80) || 'Unknown speaker', text: text(l.text, 8_000) })) }));
  const items: Item[] = list(p.items).filter((i) => text(i.id) && text(i.title)).map((i) => ({
    id: text(i.id, 60), kind: one(i.kind, ['requirement', 'decision', 'action', 'question', 'risk'], 'requirement'), title: text(i.title, 200),
    // A meeting that is not in the file cannot be opened, so the item counts as added by hand.
    ...(meetings[i.meeting] ? { meeting: i.meeting, line: number(i.line, 1, 1), quote: text(i.quote, 2_000) } : { meeting: -1, line: 0, quote: '' }),
    status: one(i.status, ['review', 'accepted', 'rejected'], 'review'), who: text(i.who, 80), due: text(i.due, 80), done: i.done === true,
    size: one(i.size, ['S', 'M', 'L', 'XL'], 'M'), team: one(i.team, ['Technology', 'Compliance', 'Operations'], 'Technology'), extra: number(i.extra, 0), needs: (Array.isArray(i.needs) ? i.needs : []).filter((n: unknown) => typeof n === 'string').slice(0, 50),
    rule: text(i.rule, 200), release: one(i.release, ['now', 'next', 'later'], 'later'), ...(['must', 'should', 'could'].includes(i.priority) ? { priority: i.priority } : {}),
  }));
  const people = p.limits?.people ?? {};
  return {
    id: `own-${Date.now()}`, name: text(p.name, 120), company: text(p.company, 120), industry: text(p.industry, 120), meetings, items,
    limits: { budget: number(p.limits?.budget, 100, 1), weeks: number(p.limits?.weeks, 12, 1), rate: number(p.limits?.rate, 4, 0.1), people: { Technology: number(people.Technology, 2, 1), Compliance: number(people.Compliance, 1, 1), Operations: number(people.Operations, 1, 1) } },
    changes: list(p.changes).map((c) => ({ topic: text(c.topic, 200), steps: list(c.steps).filter((s) => meetings[s.at?.[0]]).map((s) => ({ at: [s.at[0], number(s.at[1], 1, 1)] as [number, number], text: text(s.text) })) })).filter((c) => c.topic && c.steps.length),
    terms: pairs(p.terms), late: Object.fromEntries(Object.entries(p.late ?? {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)).map(([k, v]) => [k, Math.max(0, v as number)])),
  };
}
