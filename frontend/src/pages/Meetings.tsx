import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useEffect, useRef, useState } from 'react';
import { PHRASES } from '@clarityai/shared/phrases';
import { explain, unknown } from '@clarityai/shared/read';
import type { Item, Line } from '@clarityai/shared/types';
import type { Edit, Work } from '../hooks/useWork';
import { day, KINDS } from '../lib/names';
import { bringIntoView } from '../lib/scroll';

/** A place in a meeting to scroll to: a finding, or a line from a search. */
export type Focus = Pick<Item, 'id' | 'meeting' | 'line'>;

function Words({ line, items, on, terms }: { line: Line; items: Item[]; on: string | null; terms: Record<string, string> }) {
  const marks = items.map((i) => ({ i, at: line.text.indexOf(i.quote) })).filter((m) => m.at >= 0).sort((a, b) => a.at - b.at);
  const parts: { text: string; item?: Item }[] = [];
  let at = 0;
  for (const m of marks) {
    if (m.at < at) continue;
    parts.push({ text: line.text.slice(at, m.at) }, { text: m.i.quote, item: m.i });
    at = m.at + m.i.quote.length;
  }
  parts.push({ text: line.text.slice(at) });
  const inner = (text: string) => explain(text, terms).map((p, k) => (p.term ? <abbr key={k} title={p.term}>{p.text}</abbr> : p.text));
  return <p>{parts.map((p, k) => (p.item ? <mark key={k} data-on={marks.some((m) => m.i.id === on && m.i.quote === p.text)} title={`${KINDS[p.item.kind]}: ${p.item.title}`}>{inner(p.text)}</mark> : <span key={k}>{inner(p.text)}</span>))}</p>;
}

export function Meetings({ project, change, focus, onAdd }: { project: Work; change(edit: Edit): void; focus: Focus | null; onAdd(): void }) {
  const [at, setAt] = useState(focus?.meeting ?? Math.max(0, project.meetings.length - 1));
  const [draft, setDraft] = useState<Record<string, string>>({});
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => { if (focus) setAt(focus.meeting); }, [focus]);
  useEffect(() => {
    const line = focus && pane.current?.querySelector<HTMLElement>(`[data-line="${focus.line}"]`);
    if (line && focus.meeting === at) bringIntoView(pane.current!, line);
  }, [focus, at]);
  const meeting = project.meetings[at];
  if (!meeting) return <div className="blank"><p>No meetings yet. Add a transcript and ClarityAI marks what was asked for, decided and promised.</p><Button label="Add a meeting" variant="primary" onClick={onAdd} /></div>;
  const items = project.items.filter((i) => i.meeting === at && i.status !== 'rejected');
  const ask = unknown(meeting.lines, project.terms);
  const said = meeting.lines.map((l) => l.text).join(' ');
  const known = Object.entries({ ...project.terms, ...PHRASES }).filter(([t]) => explain(said, { [t]: 'x' }).some((p) => p.term === 'x'));
  const talk = new Map<string, number>();
  for (const l of meeting.lines) talk.set(l.speaker, (talk.get(l.speaker) ?? 0) + l.text.split(' ').length);
  const total = [...talk.values()].reduce((a, b) => a + b, 0);
  return (
    <div className="meetings">
      <nav className="meeting-list" aria-label="Meetings">
        {project.meetings.map((m, i) => <button key={i} type="button" aria-current={i === at} onClick={() => setAt(i)}><span>{m.title}</span><span className="meta">{day(m.date)}</span></button>)}
      </nav>
      <div className="transcript" ref={pane} tabIndex={0} role="region" aria-label="Transcript">
        <ol>{meeting.lines.map((l) => <li key={l.number} value={l.number} data-line={l.number} data-here={focus?.meeting === at && focus.line === l.number}><span className="speaker">{l.speaker}</span><Words line={l} items={items.filter((i) => i.line === l.number)} on={focus?.id ?? null} terms={project.terms} /></li>)}</ol>
      </div>
      <aside className="about">
        {ask.length > 0 && <section><h2>What do these mean?</h2><p className="meta">ClarityAI does not know these terms, so it asks and does not guess.</p>
          {ask.slice(0, 6).map((t) => <form key={t} className="ask" onSubmit={(e) => { e.preventDefault(); if (draft[t]?.trim()) change((p) => ({ ...p, terms: { ...p.terms, [t]: draft[t].trim() } })); }}><TextInput label={t} value={draft[t] ?? ''} onChange={(v) => setDraft({ ...draft, [t]: v })} /><Button label="Save" type="submit" isDisabled={!draft[t]?.trim()} /></form>)}</section>}
        {items.some((i) => i.kind === 'decision') && <section><h2>Decided here</h2><ul className="plain">{items.filter((i) => i.kind === 'decision').map((i) => <li key={i.id}>{i.title}</li>)}</ul></section>}
        {project.changes.length > 0 && <section><h2>What changed</h2>{project.changes.map((c) => <div key={c.topic} className="change"><h3>{c.topic}</h3><ol>{c.steps.map((s, k) => <li key={k}><span>{s.text}</span><span className="meta">{day(project.meetings[s.at[0]].date)}</span></li>)}</ol></div>)}</section>}
        <section><h2>Who spoke</h2><ul className="talk">{[...talk].sort((a, b) => b[1] - a[1]).map(([name, n]) => <li key={name}><span>{name}</span><span className="bar" aria-hidden="true"><span className="fill" style={{ transform: `scaleX(${n / Math.max(...talk.values())})` }} /></span><span className="meta">{Math.round((n / total) * 100)}%</span></li>)}</ul></section>
        {known.length > 0 && <section><h2>Words to know</h2><dl>{known.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl></section>}
      </aside>
    </div>
  );
}
