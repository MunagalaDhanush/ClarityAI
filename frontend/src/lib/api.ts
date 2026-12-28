import type { Found } from '@clarityai/shared/read';
import type { Hit } from '@clarityai/shared/search';
import type { Line, Meeting } from '@clarityai/shared/types';

export type Health = { ai: boolean; model: string | null; free: boolean };
/** Shown next to every AI button when the service may use what it is sent. */
export const FREE_PLAN = 'On this plan, Google may use what you send to improve its products, and people may read it. Do not send confidential or personal information.';
export type Answer = { statements: { text: string; id: string; quote: string }[]; hits: Hit[] };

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
export const askAI = (question: string, meetings: Meeting[]) => post<Answer>('/api/ask', { question, meetings });
