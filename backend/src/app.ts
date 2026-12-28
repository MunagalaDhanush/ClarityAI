import { z } from 'zod';
import { assist } from './services/assist.js';
import { readMeeting } from './services/findings.js';
import type { Models } from './services/models.js';
import { prioritize } from './services/prioritize.js';

const MAX_BODY = 400_000;
const line = z.object({ number: z.number(), speaker: z.string().max(80), text: z.string().max(8_000) });
const terms = z.record(z.string().max(60), z.string().max(300));
const findingsBody = z.object({ lines: z.array(line).min(1).max(1_500), terms: terms.default({}) });
const meetings = z.array(z.object({ title: z.string().max(200), date: z.string().max(20), lines: z.array(line).max(1_500) })).max(60);
const assistBody = z.object({
  question: z.string().trim().min(2).max(500), page: z.string().max(20).default(''), facts: z.array(z.string().max(4_000)).max(220).default([]), meetings: meetings.default([]),
  history: z.array(z.object({ question: z.string().max(500), answer: z.string().max(2_000) })).max(6).default([]),
});
const prioritizeBody = z.object({
  work: z.array(z.object({ id: z.string().max(60), title: z.string().max(200), size: z.enum(['S', 'M', 'L', 'XL']), team: z.enum(['Technology', 'Compliance', 'Operations']), needs: z.array(z.string().max(60)).max(50), rule: z.string().max(200) })).min(1).max(120),
  meetings,
});

class Refused extends Error { constructor(readonly status: number, message: string) { super(message); } }

async function read<T>(request: Request, shape: z.ZodType<T>): Promise<T> {
  // Asking for JSON stops other websites from posting here through a visitor's browser.
  if (!request.headers.get('content-type')?.includes('application/json')) throw new Refused(415, 'Send JSON.');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Refused(413, 'The transcript is too long. Split it into parts.');
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new Refused(400, 'The request could not be read.'); }
  const parsed = shape.safeParse(body);
  if (!parsed.success) throw new Refused(400, 'The request is missing something or a value is too long.');
  return parsed.data;
}

/** What went wrong with the AI service, in words a user can act on. */
function explain(error: unknown): Refused {
  const status = (error as { statusCode?: number })?.statusCode;
  if (status === 401 || (status === 400 && /api key/i.test(String((error as Error).message)))) return new Refused(502, 'The AI key was not accepted. Check the key on the server.');
  if (status === 403) return new Refused(502, 'The AI service refused the request. The account may need a payment method.');
  if (status === 404) return new Refused(502, 'This AI model is not available any more. Set another one on the server.');
  if (status === 413) return new Refused(502, 'The transcript is too long for this AI plan. Try a shorter one.');
  if (status === 429) return new Refused(502, 'The AI limit was reached. Wait a minute and try again.');
  return new Refused(502, 'The AI service did not give a usable answer. Try again.');
}

/** The whole API as one function from request to response, so it can be tested without a network. */
export function createApp(models: Models | null) {
  const ai = () => { if (!models) throw new Refused(503, 'AI is not set up.'); return models; };
  const routes: Record<string, (request: Request) => Promise<object>> = {
    'GET /api/health': async () => ({ ok: true, ai: !!models, model: models?.name ?? null, free: models?.free ?? false }),
    'POST /api/findings': async (request) => {
      const { language } = ai(), body = await read(request, findingsBody);
      return readMeeting(body.lines, body.terms, language).catch((e) => { throw explain(e); });
    },
    'POST /api/assist': async (request) => {
      const service = ai(), body = await read(request, assistBody);
      return assist(body, service).catch((e) => { throw explain(e); });
    },
    'POST /api/prioritize': async (request) => {
      const { language } = ai(), body = await read(request, prioritizeBody);
      return prioritize(body.work, body.meetings, language).catch((e) => { throw explain(e); });
    },
  };
  return async (request: Request): Promise<Response> => {
    const route = routes[`${request.method} ${new URL(request.url).pathname}`];
    try {
      if (!route) throw new Refused(404, 'Not found.');
      return Response.json(await route(request), { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      const refused = error instanceof Refused ? error : new Refused(500, 'Something went wrong.');
      return Response.json({ error: refused.message }, { status: refused.status });
    }
  };
}
