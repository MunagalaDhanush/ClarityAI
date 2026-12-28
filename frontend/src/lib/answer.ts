import { facts, OWED, owed } from '@clarityai/shared/context';
import { HELP } from '@clarityai/shared/help';
import { keywordSearch, turnsOf, type Turn } from '@clarityai/shared/search';
import type { Work } from '../hooks/useWork';
import type { Assistance, Statement } from './api';

/** Help questions and the list of open promises have a ready answer, so it needs no AI and no waiting. */
export function readyAnswer(question: string, project: Work | null): Assistance | null {
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  if (project && plain(question) === plain(OWED) && project.items.some((i) => i.kind === 'action' && i.status === 'accepted' && !i.done)) return { statements: [{ text: owed(project), kind: 'plan', id: '', quote: '' }], action: 'todo', next: [] };
  const h = HELP.find((x) => plain(x.question) === plain(question));
  return h ? { statements: [{ text: h.answer, kind: 'help', id: h.id, quote: '' }], action: 'none', next: [] } : null;
}

/** Without AI: the closest help, plan facts and lines from the meetings, as they are. */
export function searchAnswer(question: string, project: Work | null): Assistance {
  const as = (list: { id: string; title: string; text: string }[]): Turn[] => list.map((x) => ({ ...x, meeting: 0, date: '', line: 0, speaker: '' }));
  const plan = project ? facts(project).map((text, n) => ({ id: String(n), title: '', text })) : [];
  const turns = project ? turnsOf(project.meetings) : [];
  const helps = keywordSearch(as(HELP.map((h) => ({ id: h.id, title: h.question, text: h.answer }))))(question).slice(0, 1).map((id): Statement => ({ text: HELP.find((h) => h.id === id)!.answer, kind: 'help', id, quote: '' }));
  const known = keywordSearch(as(plan))(question).slice(0, 2).map((id): Statement => ({ text: plan[Number(id)].text, kind: 'plan', id: '', quote: '' }));
  const said = keywordSearch(turns)(question).slice(0, 2).map((id): Statement => ({ text: '', kind: 'said', id, quote: turns.find((t) => t.id === id)!.text }));
  return { statements: project ? [...known, ...said, ...(known.length + said.length ? [] : helps)] : helps, action: 'none', next: [] };
}
