import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { models } from './services/models.js';

const ENV = fileURLToPath(new URL('../.env', import.meta.url));
const SITE = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };

if (existsSync(ENV)) process.loadEnvFile(ENV);
const service = models();
const app = createApp(service);
const port = Number(process.env.PORT) || 8787;

/** Serves the API, and the built frontend when there is one. Listens on this computer only. */
createServer(async (req, res) => {
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  if (host !== 'localhost' && host !== '127.0.0.1') return void res.writeHead(403).end();
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  if (path.startsWith('/api/')) {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size > 2_000_000) return void res.writeHead(413).end(); chunks.push(chunk); }
    const reply = await app(new Request(`http://localhost${req.url}`, { method: req.method, headers: { 'content-type': req.headers['content-type'] ?? '' }, body: chunks.length ? Buffer.concat(chunks) : undefined }));
    return void res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
  }
  const file = join(SITE, normalize(path === '/' ? '/index.html' : path));
  if (!file.startsWith(SITE) || !existsSync(file)) return void res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found. Run "npm run build" first to see the site here.');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'x-content-type-options': 'nosniff' }).end(await readFile(file));
}).listen(port, '127.0.0.1', () => console.log(`ClarityAI is at http://localhost:${port}. AI: ${service?.name ?? 'off'}`));
