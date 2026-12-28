import assert from 'node:assert/strict';
import { test } from 'node:test';
import { suggest } from '@clarityai/shared/read';
import { MockEmbeddingModelV4, MockLanguageModelV4 } from 'ai/test';
import { expected, meetings, score } from '../scripts/evaluate.js';
import { createApp } from '../src/app.js';
import { models, type Models } from '../src/services/models.js';

const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } };
const says = (reply: object) => new MockLanguageModelV4({ doGenerate: async () => ({ content: [{ type: 'text', text: JSON.stringify(reply) }], finishReason: { unified: 'stop', raw: 'stop' }, usage, warnings: [] }) });
const fails = (statusCode: number) => new MockLanguageModelV4({ doGenerate: async () => { throw Object.assign(new Error('no'), { statusCode }); } });
const using = (language: Models['language'], embedding: Models['embedding'] = null): Models => ({ name: 'stand-in', language, embedding });
const lines = [{ number: 1, speaker: 'Ana', text: 'Friday is too late.' }, { number: 2, speaker: 'Bo', text: 'Okay, Wednesday it is.' }];
const post = async (service: Models | null, path: string, body: unknown, type = 'application/json') => {
  const reply = await createApp(service)(new Request(`http://localhost${path}`, { method: 'POST', headers: { 'content-type': type }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
  return { status: reply.status, body: (await reply.json()) as any };
};

test('health says whether AI is set up', async () => {
  const get = async (m: Models | null) => (await createApp(m)(new Request('http://localhost/api/health'))).json() as Promise<any>;
  assert.deepEqual(await get(null), { ok: true, ai: false, model: null, free: false });
  assert.equal((await get(using(says({})))).ai, true);
});
test('the environment decides the AI service', () => {
  assert.equal(models({}), null);
  assert.match(models({ GEMINI_API_KEY: 'x', GROQ_API_KEY: 'x' })!.name, /Gemini/);
  assert.equal(models({ GEMINI_API_KEY: 'x' })!.free, true);
  assert.equal(models({ GEMINI_API_KEY: 'x', GEMINI_PAID: 'true' })!.free, false);
  assert.match(models({ GROQ_API_KEY: 'x' })!.name, /Groq/);
  assert.match(models({ AI_GATEWAY_API_KEY: 'x' })!.name, /Gateway/);
});
test('findings keep real quotes and drop invented ones', async () => {
  const item = { kind: 'decision', title: 'Send the list on Wednesday', line: 2, quote: 'Wednesday it is', who: '', due: '' };
  const { status, body } = await post(using(says({ items: [item, { ...item, quote: 'we will use blockchain' }, { ...item, line: 9 }] })), '/api/findings', { lines });
  assert.equal(status, 200);
  assert.deepEqual(body, { found: [item], removed: 2 });
});
test('answers name the turn they come from', async () => {
  const embedding = new MockEmbeddingModelV4({ maxEmbeddingsPerCall: 99, doEmbed: async ({ values }) => ({ embeddings: values.map((_, i) => [1, i]), warnings: [] }) });
  const { body } = await post(using(says({ statements: [{ text: 'On Wednesday.', passage: 2, quote: 'Wednesday it is' }, { text: 'Never.', passage: 1, quote: 'it will never happen' }] }), embedding), '/api/ask', { question: 'When is the list sent?', meetings: [{ title: 'Check-in', date: '2026-01-05', lines }] });
  assert.deepEqual(body.statements, [{ text: 'On Wednesday.', id: '0-2', quote: 'Wednesday it is' }]);
});
test('problems have clear messages', async () => {
  assert.equal((await post(null, '/api/findings', { lines })).status, 503);
  assert.equal((await post(using(says({})), '/api/findings', 'not json')).status, 400);
  assert.equal((await post(using(says({})), '/api/findings', { lines: [] })).status, 400);
  assert.equal((await post(using(says({})), '/api/findings', { lines }, 'text/plain')).status, 415);
  assert.equal((await post(using(says({})), '/api/findings', 'x'.repeat(400_001))).status, 413);
  assert.equal((await post(using(says({})), '/api/nothing', {})).status, 404);
  assert.match((await post(using(fails(429)), '/api/findings', { lines })).body.error, /limit was reached/);
  assert.match((await post(using(fails(401)), '/api/findings', { lines })).body.error, /key was not accepted/);
});
test('the published score for signal phrases is true', () => {
  const { missed: _, ...result } = score(meetings.map(suggest), expected);
  assert.deepEqual(result, { expected: 22, found: 9, suggested: 19, wrong: 9 });
});
