import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { limiter } from '../src/services/limit.js';
import handler from '../src/vercel.js';

test('the limit is for each visitor and ends after the window', () => {
  let time = 0;
  const allow = limiter(2, 100, () => time);
  assert.deepEqual([allow('a'), allow('a'), allow('a'), allow('b')], [true, true, false, true]);
  time = 100;
  assert.equal(allow('a'), true);
});

test('the public API refuses other sites and too many requests', async () => {
  const server = createServer((req, res) => void handler(req, res)).listen(0);
  const site = `http://localhost:${(server.address() as AddressInfo).port}`;
  const post = (origin?: string) => fetch(`${site}/api/ask`, { method: 'POST', headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) }, body: '{}' }).then((r) => r.status);
  try {
    assert.equal((await fetch(`${site}/api/health`)).status, 200);
    assert.equal(await post(), 403);
    assert.equal(await post('https://example.com'), 403);
    for (let i = 0; i < 30; i++) assert.notEqual(await post(site), 429);
    assert.equal(await post(site), 429);
  } finally { server.close(); }
});
