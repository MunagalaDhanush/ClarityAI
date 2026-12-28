import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './app.js';
import { limiter } from './services/limit.js';
import { models } from './services/models.js';

const service = models();
const app = createApp(service), withoutAI = createApp(null);
/** Google's terms do not allow its free plan in apps offered in the European Economic Area, Switzerland and the UK. */
const NOT_FREE = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB'.split(' '));
const allow = limiter(10, 10 * 60_000);
const refuse = (res: ServerResponse, status: number, error: string) => void res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ error }));

/** The API on Vercel. Anyone can reach it, so AI requests must come from this site and are limited for each visitor. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const host = req.headers.host ?? '';
  if (req.method === 'POST') {
    let from = '';
    try { from = new URL(req.headers.origin ?? '').host; } catch { /* no origin */ }
    if (from !== host) return refuse(res, 403, 'Requests must come from the ClarityAI site.');
    if (!allow(String(req.headers['x-real-ip'] ?? 'unknown'))) return refuse(res, 429, 'That is a lot of AI requests. Wait ten minutes and try again.');
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > 2_000_000) return refuse(res, 413, 'The transcript is too long. Split it into parts.'); chunks.push(chunk); }
  const here = service?.free && NOT_FREE.has(String(req.headers['x-vercel-ip-country'] ?? '')) ? withoutAI : app;
  const reply = await here(new Request(`https://${host}${req.url}`, { method: req.method, headers: { 'content-type': req.headers['content-type'] ?? '' }, body: chunks.length ? Buffer.concat(chunks) : undefined }));
  res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
}
