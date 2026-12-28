import type { Found } from '@clarityai/shared/read';
import type { Judgement } from '@clarityai/shared/arrange';
import type { Item, Line, Meeting } from '@clarityai/shared/types';

export type Health = { ai: boolean; model: string | null; free: boolean };
/** Shown next to every AI button when the service may use what it is sent. */
export const FREE_PLAN = 'On this plan, Google may use what you send to improve its products, and people may read it. Do not send confidential or personal information.';
export type Statement = { text: string; kind: 'said' | 'plan' | 'help'; id: string; quote: string };
export type Assistance = { statements: Statement[]; action: 'none' | 'overview' | 'meetings' | 'review' | 'plan' | 'todo' | 'add' | 'suggest'; next: string[]; removed?: number };
export type Question = { question: string; page: string; facts: string[]; meetings: Meeting[]; history: { question: string; answer: string }[] };

/** Without a backend, for example as a static page, the app works with AI switched off. */
export async function health(): Promise<Health> {
  try {
    const reply = await fetch('/api/health');
    const body = await reply.json();
    return { ai: body.ai === true, model: body.model ?? null, free: body.free === true };
  } catch { return { ai: false, model: null, free: false }; }
}

async function post<T>(path: string, body: object): Promise<T> {
  let reply: Response;
  try { reply = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('The server could not be reached. Check that it is running.'); }
  const data = await reply.json().catch(() => ({}));
  if (!reply.ok) throw new Error(data.error ?? 'Something went wrong. Try again.');
  return data as T;
}
export const readWithAI = (lines: Line[], terms: Record<string, string>) => post<{ found: Found[]; removed: number }>('/api/findings', { lines, terms });
export const assist = (body: Question) => post<Assistance>('/api/assist', body);
export const judgeWithAI = (work: Item[], meetings: Meeting[]) => post<{ judged: Judgement[]; removed: number }>('/api/prioritize', { work: work.map(({ id, title, size, team, needs, rule }) => ({ id, title, size, team, needs, rule })), meetings });
