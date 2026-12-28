import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, arrange, judgeByWords } from '../src/arrange.js';
import { facts, isList, owed, questionsFor } from '../src/context.js';
import { HELP } from '../src/help.js';
import { samples } from '../src/samples/index.js';
import { after, effect, EFFORT, fixes, move, plan } from '../src/plan.js';
import { explain, open, parse, suggest, unknown } from '../src/read.js';
import type { Item } from '../src/types.js';

const projects = samples.map(open);
const limits = { budget: 100, weeks: 10, rate: 1, people: { Technology: 1, Compliance: 1, Operations: 1 } };
const item = (id: string, patch: Partial<Item> = {}): Item => ({ id, kind: 'requirement', title: id, meeting: 0, line: 1, quote: '', status: 'accepted', who: '', due: '', done: false, size: 'S', team: 'Technology', extra: 0, needs: [], rule: '', release: 'now', ...patch });

test('every sample item quotes words that were really said', () => {
  for (const p of projects) for (const i of p.items) assert.ok(p.meetings[i.meeting].lines.find((l) => l.number === i.line)?.text.includes(i.quote), `${p.id} ${i.id}`);
});
test('samples start inside their limits, and every need exists', () => {
  for (const p of projects) {
    assert.deepEqual(plan(p.items, p.limits).problems, []);
    for (const i of p.items) for (const n of i.needs) assert.ok(p.items.some((o) => o.id === n), n);
  }
});
test('work waits for what it needs, and one team does one thing at a time', () => {
  for (const p of projects) {
    const r = plan(p.items, p.limits), at = (id: string) => r.slots.get(id)!;
    const now = p.items.filter((i) => r.slots.has(i.id));
    for (const i of now) for (const n of i.needs) if (r.slots.has(n)) assert.ok(at(n).end <= at(i.id).start + 1e-9);
    for (const a of now) for (const b of now) if (a.id < b.id && a.team === b.team) assert.ok(at(a.id).end <= at(b.id).start + 1e-9 || at(b.id).end <= at(a.id).start + 1e-9);
    assert.ok(Math.abs(r.weeks - Math.max(...now.map((i) => at(i.id).end))) < 1e-9);
  }
});
test('cost and time add up by hand', () => {
  const r = plan([item('a', { size: 'M', extra: 7 }), item('b', { size: 'L', team: 'Operations', needs: ['a'] })], limits);
  assert.equal(r.cost, EFFORT.M + 7 + EFFORT.L);
  assert.equal(r.weeks, 14);
  assert.deepEqual(r.problems.map((p) => p.text), ['4 weeks past the deadline']);
  assert.deepEqual([...r.chain].sort(), ['a', 'b']);
});
test('leaving out something needed, or a rule, is reported', () => {
  const items = [item('base'), item('top', { needs: ['base'] }), item('law', { needs: ['base'], rule: 'HIPAA', team: 'Compliance' })];
  assert.match(effect(items, limits, 'base', 'next').text, /“top” needs “base” first/);
  assert.match(effect(items, limits, 'law', 'later').text, /HIPAA is not covered/);
  assert.equal(plan(move(items, 'law', 'later'), limits).rules.met, 0);
});
test('a loop of needs does not hang', () => {
  assert.equal(plan([item('a', { needs: ['b'] }), item('b', { needs: ['a'] })], limits).slots.size, 2);
});
test('every suggested fix helps and never drops a rule or a need', () => {
  for (const p of projects) {
    const items = p.items.map((i) => (i.status === 'review' ? { ...i, status: 'accepted' as const, release: 'now' as const } : i));
    const before = plan(items, p.limits), ideas = fixes(items, p.limits);
    assert.ok(before.problems.length > 0 && ideas.length > 0, p.id);
    for (const f of ideas) {
      const r = plan(move(items, f.id, f.to), p.limits);
      assert.ok(r.cost < before.cost || r.weeks < before.weeks);
      assert.ok(!r.problems.some((x) => x.kind === 'rule' || x.kind === 'needs'), f.label);
    }
  }
});
test('a delay on the marked chain delays the release', () => {
  const p = projects[0], r = plan(p.items, p.limits);
  assert.ok(Math.abs(plan(p.items, p.limits, { link: 3 }).weeks - r.weeks - 3) < 1e-9);
  assert.ok(after(p.items, 'link').has('wait'));
});
test('transcripts from Zoom, Teams and plain notes can be read', () => {
  assert.deepEqual(parse('WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\n<v Ana Ruiz>We need it.</v>').map((l) => [l.speaker, l.text]), [['Ana Ruiz', 'We need it.']]);
  assert.deepEqual(parse('1\n00:00:01.000 --> 00:00:02.000\nAna Ruiz: Hello\n\n2\n00:00:02.000 --> 00:00:03.000\nAna Ruiz: again').map((l) => l.text), ['Hello again']);
  assert.deepEqual(parse('[00:01:12] SARAH CHEN (PM): Hi\nsecond part').map((l) => [l.speaker, l.text]), [['Sarah Chen', 'Hi second part']]);
  assert.deepEqual(parse('Weekly check-in\n\nBo: Hi there').map((l) => [l.number, l.speaker]), [[1, 'Bo']]);
  assert.equal(parse('just some notes')[0].speaker, 'Unknown speaker');
});
test('known words are explained and unknown ones are asked about', () => {
  assert.ok(explain('We must not boil the ocean', {}).some((p) => p.term));
  assert.deepEqual(unknown(parse('Ana Ruiz: The QRP and EHR are down'), { EHR: 'x' }), ['QRP']);
});
test('signal phrases find 64 of 66 items in the samples, with 9 extra', () => {
  let found = 0, expected = 0, said = 0;
  for (const p of projects) p.meetings.forEach((m, at) => {
    const want = new Set(p.items.filter((i) => i.meeting === at).map((i) => `${i.kind}:${i.line}`)), got = suggest(m.lines).map((f) => `${f.kind}:${f.line}`);
    expected += want.size; said += got.length; found += got.filter((g) => want.has(g)).length;
  });
  assert.deepEqual({ found, expected, extra: said - found }, { found: 64, expected: 66, extra: 9 });
});

test('a suggested plan always fits, and the user can take only a part of it', () => {
  for (const p of projects) for (const budget of [p.limits.budget, 120, 60, 25]) for (const weeks of [p.limits.weeks, 6]) {
    const limits = { ...p.limits, budget, weeks }, r = arrange(p.items, limits, judgeByWords(p.items, p.meetings));
    assert.ok(r.after.cost <= budget && r.after.weeks <= weeks + 1e-9, `${p.id} ${budget} ${weeks}`);
    assert.ok(!r.after.problems.some((x) => x.kind === 'needs'));
    assert.deepEqual(apply(p.items, []), p.items);
  }
});
test('a plan that already fits is left alone', () => {
  for (const p of projects) assert.ok(!arrange(p.items, p.limits, judgeByWords(p.items, p.meetings)).changes.some((c) => c.patch.release === 'next' || c.patch.release === 'later'), p.id);
});
test('a priority set by a person wins, and needs never form a loop', () => {
  const p = projects[0], work = p.items.filter((i) => i.kind === 'requirement' && i.status === 'accepted'), [a, b] = work.filter((i) => !i.rule);
  const judged = work.map((i) => ({ id: i.id, priority: 'must' as const, why: '', meeting: 0, line: 1, quote: '', needs: i.id === a.id ? [b.id] : i.id === b.id ? [a.id] : [] }));
  const r = arrange(p.items.map((i) => (i.id === a.id ? { ...i, priority: 'could' as const } : i)), { ...p.limits, budget: 40 }, judged);
  assert.ok(!r.changes.some((c) => c.id === a.id && c.patch.priority));
  const now = apply(p.items, r.changes), needs = (id: string) => now.find((i) => i.id === id)!.needs;
  assert.ok(!(needs(a.id).includes(b.id) && needs(b.id).includes(a.id)));
});
test('every page has questions, and the facts match the engine', () => {
  for (const p of projects) {
    const w = { ...p, late: {} }, now = plan(p.items, p.limits);
    assert.ok(facts(w)[0].includes(`$${now.cost}k`));
    for (const page of ['overview', 'meetings', 'review', 'plan', 'todo', 'add'] as const) { const q = questionsFor(w, page); assert.ok(q.length >= 2 && q.length <= 4, page); assert.ok(q.every((x) => x.length <= 500)); }
  }
  assert.ok(questionsFor(null, 'home').length >= 3);
  assert.equal(new Set(HELP.map((h) => h.id)).size, HELP.length);
});
test('the list of open promises names everyone', () => {
  const p = projects[0], all = owed(p);
  assert.ok(isList(all) && facts({ ...p, late: {} }).includes(all));
  for (const i of p.items.filter((x) => x.kind === 'action')) assert.ok(all.includes(i.title) && all.includes(i.who), i.title);
  const many = { ...p, items: Array.from({ length: 50 }, (_, n) => ({ ...p.items.find((x) => x.kind === 'action')!, id: `t${n}`, title: `Task ${n}` })) };
  assert.ok(owed(many).endsWith('and 10 more on the To do page') && owed(many).length <= 4_000);
});
