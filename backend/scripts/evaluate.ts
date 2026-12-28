/** Compare what the app finds with the answer key. Add --ai to test the AI instead of the signal phrases. */
import { existsSync, readFileSync } from 'node:fs';
import { parse, suggest, type Found } from '@clarityai/shared/read';
import { readMeeting } from '../src/services/findings.js';
import { models } from '../src/services/models.js';

type Key = { meetings: string[]; expected: { meeting: number; lines: number[]; kind: string }[] };
const at = (name: string) => new URL(`../../examples/${name}`, import.meta.url);
const key: Key = JSON.parse(readFileSync(at('onboarding-key.json'), 'utf8'));

export function score(found: Found[][], expected: Key['expected']) {
  const right = (f: Found, m: number) => expected.some((e) => e.meeting === m && e.kind === f.kind && e.lines.includes(f.line));
  const all = found.flatMap((list, m) => list.map((f) => right(f, m)));
  const hit = expected.filter((e) => found[e.meeting].some((f) => f.kind === e.kind && e.lines.includes(f.line)));
  return { expected: expected.length, found: hit.length, suggested: all.length, wrong: all.filter((ok) => !ok).length, missed: expected.filter((e) => !hit.includes(e)) };
}
export const meetings = key.meetings.map((name) => parse(readFileSync(at(name), 'utf8')));
export const expected = key.expected;

if (process.argv[1]?.endsWith('evaluate.ts')) {
  const env = new URL('../.env', import.meta.url);
  if (existsSync(env)) process.loadEnvFile(env);
  const ai = process.argv.includes('--ai') ? models() : null;
  if (process.argv.includes('--ai') && !ai) { console.error('No AI key found. Add one to backend/.env.'); process.exit(1); }
  const found: Found[][] = [];
  for (const lines of meetings) found.push(ai ? (await readMeeting(lines, {}, ai.language)).found : suggest(lines));
  const { missed, ...result } = score(found, expected);
  console.log(`Method: ${ai?.name ?? 'signal phrases, no AI'}`);
  console.log(`Found ${result.found} of ${result.expected} expected items. Suggested ${result.suggested}, of which ${result.wrong} were not expected.`);
  for (const m of missed) console.log(`Missed ${m.kind}: ${key.meetings[m.meeting]}, line ${m.lines.join(' or ')}`);
}
