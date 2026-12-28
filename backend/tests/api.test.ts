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
const meeting = [{ title: 'Check-in', date: '2026-01-05', lines }];
test('the companion keeps only statements with a real quote and known numbers', async () => {
  const embedding = new MockEmbeddingModelV4({ maxEmbeddingsPerCall: 99, doEmbed: async ({ values }) => ({ embeddings: values.map((_, i) => [1, i]), warnings: [] }) });
  const facts = ['This release takes 9 weeks of 12 and costs $80k of $90k.'];
  // Sources: 1 and 2 are the turns, 3 is the fact, then the help.
  const reply = { action: 'plan', next: ['Who asked for it?', 'x'.repeat(200)], statements: [
    { text: 'On Wednesday.', source: 2, quote: 'Wednesday it is' }, { text: 'Never.', source: 1, quote: 'it will never happen' },
    { text: 'It takes 9 weeks.', source: 3, quote: 'takes 9 weeks' }, { text: 'It takes 7 weeks.', source: 3, quote: 'takes 9 weeks' }, { text: 'Hm.', source: 99, quote: 'nothing here' },
  ] };
  const { body } = await post(using(says(reply), embedding), '/api/assist', { question: 'When is the list sent?', page: 'plan', facts, meetings: meeting });
  assert.deepEqual(body, { action: 'plan', next: ['Who asked for it?'], removed: 3, statements: [
    { text: 'On Wednesday.', kind: 'said', id: '0-2', quote: 'Wednesday it is' }, { text: 'It takes 9 weeks.', kind: 'plan', id: '', quote: 'takes 9 weeks' },
  ] });
});
test('a list is shown whole, whatever the model says about it', async () => {
  const list = 'All open to-dos, 2 in total:\n- Ana: Call Bo, due Friday\n- Bo: Send the list';
  const { body } = await post(using(says({ action: 'none', next: [], statements: [{ text: 'Only Ana owes something.', source: 1, quote: 'made up' }, { text: 'And Bo.', source: 1, quote: 'x' }] })), '/api/assist', { question: 'Who owes what?', facts: [list] });
  assert.deepEqual([body.statements, body.removed], [[{ text: list, kind: 'plan', id: '', quote: '' }], 0]);
});
test('the companion also helps when there is no project', async () => {
  const { status, body } = await post(using(says({ action: 'none', next: [], statements: [{ text: 'Open a sample.', source: 1, quote: 'Open a sample project' }] })), '/api/assist', { question: 'How do I start?' });
  assert.equal(status, 200);
  assert.deepEqual(body.statements.map((s: any) => [s.kind, s.id]), [['help', 'start']]);
});
test('judgements need a real quote and a known item', async () => {
  const work = ['a', 'b'].map((id) => ({ id, title: id, size: 'M', team: 'Technology', needs: [], rule: '' }));
  const good = { id: 'a', priority: 'must', why: 'Agreed', turn: '0-2', quote: 'Wednesday it is', size: 'S', team: 'Operations', needs: ['b', 'a', 'zz'] };
  const { body } = await post(using(says({ items: [good, good, { ...good, id: 'b', quote: 'made up words' }, { ...good, id: 'zz' }] })), '/api/prioritize', { work, meetings: meeting });
  assert.equal(body.removed, 3);
  assert.deepEqual(body.judged, [{ id: 'a', priority: 'must', why: 'Agreed', meeting: 0, line: 2, quote: 'Wednesday it is', size: 'S', team: 'Operations', needs: ['b'] }]);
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
