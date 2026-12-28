import { Button } from '@astryxdesign/core/Button';
import { keywordSearch, turnsOf } from '@clarityai/shared/search';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Work } from '../hooks/useWork';
import { askAI, FREE_PLAN, type Answer } from '../lib/api';
import { day, KINDS } from '../lib/names';
import type { Focus } from '../pages/Meetings';

type Row = { key: string; group: string; title: string; note: string; run(): void };

/** Search pages, findings and everything that was said. With AI it also answers questions. */
export function Palette({ project, ai, free, pages, onLine, onClose }: { project: Work; ai: boolean; free: boolean; pages: { name: string; go(): void }[]; onLine(at: Focus): void; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<Answer | 'busy' | { error: string } | null>(null);
  useEffect(() => { box.current?.showModal(); }, []);
  const turns = useMemo(() => turnsOf(project.meetings), [project.meetings]);
  const search = useMemo(() => keywordSearch(turns), [turns]);
  const turn = (id: string) => turns.find((t) => t.id === id)!;
  const open = (id: string) => { const t = turn(id); onLine({ id: '', meeting: t.meeting, line: t.line }); };

  const rows = useMemo<Row[]>(() => {
    const q = text.trim().toLowerCase();
    const has = (s: string) => q.split(/\s+/).every((w) => s.toLowerCase().includes(w));
    return [
      ...pages.filter((p) => !q || has(p.name)).map((p) => ({ key: p.name, group: 'Go to', title: p.name, note: '', run: p.go })),
      ...(q ? project.items.filter((i) => i.status !== 'rejected' && i.meeting >= 0 && has(i.title)).slice(0, 5).map((i) => ({ key: i.id, group: 'Findings', title: i.title, note: KINDS[i.kind], run: () => onLine(i) })) : []),
      ...(q.length > 2 ? search(q).slice(0, 6).map((id) => { const t = turn(id); return { key: id, group: 'What was said', title: t.text, note: `${t.speaker}, ${day(t.date)}`, run: () => open(id) }; }) : []),
    ];
  }, [text, project]);
  const pick = Math.min(at, Math.max(0, rows.length - 1));
  useEffect(() => { box.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [pick]);
  async function ask() {
    setAnswer('busy');
    try { setAnswer(await askAI(text.trim(), project.meetings)); } catch (e) { setAnswer({ error: e instanceof Error ? e.message : 'Try again.' }); }
  }
  return (
    <dialog ref={box} className="palette" aria-label="Search" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <div className="palette-in">
        <input autoFocus type="text" value={text} aria-label="Search this project" placeholder="Search pages, findings and what was said" maxLength={200} role="combobox" aria-expanded="true" aria-controls="palette-rows" aria-activedescendant={rows[pick] && `row-${pick}`}
          onChange={(e) => { setText(e.target.value); setAt(0); setAnswer(null); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((pick + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % Math.max(1, rows.length)); }
            if (e.key === 'Enter') { e.preventDefault(); rows[pick]?.run(); }
          }} />
        {ai && text.trim().length > 2 && !answer && <div className="palette-ask"><Button label="Answer with AI" size="sm" variant="primary" onClick={() => void ask()} /><span className="meta">Sends this project’s transcripts to the AI service.{free && ` ${FREE_PLAN}`}</span></div>}
        {answer === 'busy' && <p className="palette-note" role="status">Reading the meetings</p>}
        {answer && answer !== 'busy' && ('error' in answer ? <p className="palette-note bad" role="alert">{answer.error}</p> : (
          <div className="palette-answer" role="status">
            {answer.statements.length ? answer.statements.map((s) => <div key={s.id + s.quote}><p>{s.text}</p><button type="button" className="link" onClick={() => open(s.id)}><q>{s.quote}</q> {turn(s.id).speaker}, {day(turn(s.id).date)}</button></div>) : <p>The meetings do not answer this.</p>}
          </div>
        ))}
        <ul id="palette-rows" role="listbox" aria-label="Results">
          {rows.map((r, n) => (
            <li key={r.group + r.key} role="presentation">
              {r.group !== rows[n - 1]?.group && <span className="palette-group">{r.group}</span>}
              <div id={`row-${n}`} role="option" aria-selected={n === pick} onPointerMove={() => setAt(n)} onClick={r.run}><span className="said">{r.title}</span><span className="meta">{r.note}</span></div>
            </li>
          ))}
          {!rows.length && <li className="palette-note">Nothing matches. Try another word.</li>}
        </ul>
      </div>
    </dialog>
  );
}
