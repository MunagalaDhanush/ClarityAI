/** Build for Vercel: the site as static files, and the API as one function. Vercel runs this through vercel.json. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const OUT = '.vercel/output', API = `${OUT}/functions/api.func`;
rmSync(OUT, { recursive: true, force: true });
mkdirSync(API, { recursive: true });
cpSync('frontend/dist', `${OUT}/static`, { recursive: true });
await build({
  entryPoints: ['backend/src/vercel.ts'], outfile: `${API}/index.mjs`, bundle: true, platform: 'node', target: 'node22', format: 'esm', minify: true, legalComments: 'none',
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
});
writeFileSync(`${API}/.vc-config.json`, JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.mjs', launcherType: 'Nodejs', shouldAddHelpers: false, maxDuration: 60 }));

const headers = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
};
writeFileSync(`${OUT}/config.json`, JSON.stringify({ version: 3, routes: [
  { src: '/(.*)', headers, continue: true },
  { src: '/assets/(.*)', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true },
  { src: '/api/(.*)', dest: '/api' },
  { handle: 'filesystem' },
  { src: '/(.*)', status: 404, dest: '/index.html' },
] }, null, 2));
