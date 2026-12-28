import { Button } from '@astryxdesign/core/Button';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { TextInput } from '@astryxdesign/core/TextInput';
import { cost, effect, fixes, move, plan } from '@clarityai/shared/plan';
import { byHand } from '@clarityai/shared/read';
import type { Item, Limits, Release, Size, Team } from '@clarityai/shared/types';
import { useMemo, useState } from 'react';
import { Meters } from '../../components/Meters';
import { useDrag } from '../../hooks/useDrag';
import { editItem, type PageProps } from '../../hooks/useWork';
import { copy } from '../../lib/copy';
import { summaryText, tableText } from '../../lib/export';
import { PRIORITIES, RELEASES, releaseName as nameOf, SIZES, speaker, when } from '../../lib/names';
import { Details, Moves } from './CardDetails';

/** Three columns of work. Dragging a card shows what the move would do before it is dropped. */
export function Board({ project, change, show, focus }: PageProps & { focus: Item | null }) {
  const { items, limits, late } = project;
  const now = useMemo(() => plan(items, limits, late), [items, limits, late]);
  const [open, setOpen] = useState<string | null>(focus?.id ?? null);
  const [over, setOver] = useState<{ id: string; to: Release } | null>(null);
  const [last, setLast] = useState<{ text: string; id: string; to: Release } | null>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [copied, setCopied] = useState('');
  /** The message about a move goes away once that move is undone. */
  const told = last && items.find((i) => i.id === last.id)?.release === last.to ? last.text : '';
  const work = items.filter((i) => i.kind === 'requirement' && i.status === 'accepted');
  const find = (id: string) => items.find((i) => i.id === id)!;

  const drop = (id: string, to: Release) => {
    if (find(id).release === to) return;
    setLast({ text: `Moved “${find(id).title}” to ${nameOf(to).toLowerCase()}. ${effect(items, limits, id, to, late).text}`, id, to });
    change((p) => ({ ...p, items: move(p.items, id, to) }));
  };
  const { ghost, start } = useDrag((id, to) => setOver(to && find(id).release !== to ? { id, to } : null), drop);
  const preview = over && effect(items, limits, over.id, over.to, late);
  const ideas = useMemo(() => fixes(items, limits, late), [items, limits, late]);
  /** Any other edit makes the last message out of date, so it goes away. */
  const tweak: typeof change = (edited) => { setLast(null); change(edited); };
  const setLimit = (patch: Partial<Limits>) => tweak((p) => ({ ...p, limits: { ...p.limits, ...patch } }));

  const share = async (what: string, text: string) => setCopied((await copy(text)) ? `${what} copied` : 'Copying is blocked in this browser');

  return (
    <div className="plan">
      <section className="limits" aria-label="Limits">
        <Meters limits={limits} plan={preview?.after ?? now} />
        <Button label={editing ? 'Done' : 'Change limits'} size="sm" onClick={() => setEditing(!editing)} />
        {editing && (
          <div className="limit-form">
            <NumberInput label="Budget" units="$k" value={limits.budget} min={10} step={10} onChange={(budget) => setLimit({ budget })} />
            <NumberInput label="Deadline" units="weeks" value={limits.weeks} min={1} onChange={(weeks) => setLimit({ weeks })} />
            {(Object.keys(limits.people) as Team[]).map((t) => (
              <NumberInput key={t} label={`${t} people`} value={limits.people[t]} min={1} max={50} onChange={(n) => setLimit({ people: { ...limits.people, [t]: n } })} />
            ))}
            <NumberInput label="Cost of one person for one week" units="$k" value={limits.rate} min={1} onChange={(rate) => setLimit({ rate })} />
            <p className="meta">Sizes are rough estimates in weeks of work for one person: small 2, medium 5, large 9, huge 16.</p>
          </div>
        )}
        <div className="verdict" role="status" data-live={!!preview}>
          {preview ? <p><b>{nameOf(over!.to)}</b> {preview.text}</p>
            : now.problems.length ? (
              <>
                <p className="bad">{now.problems.map((p) => p.text).join('. ')}.</p>
                {ideas.length > 0 && <div className="ideas"><span className="meta">Ways to fix it</span>{ideas.map((f) => <Button key={f.id} label={f.label} size="sm" onClick={() => drop(f.id, f.to)} />)}</div>}
              </>
            ) : <p>{told || 'This release fits the budget, the deadline and the rules. Drag a card to see what a change would do.'}</p>}
        </div>
      </section>

      <div className="board">
        {RELEASES.map((c) => {
          const cards = work.filter((i) => i.release === c.id).sort((a, b) => (now.slots.get(a.id)?.start ?? 0) - (now.slots.get(b.id)?.start ?? 0));
          return (
            <section key={c.id} className="column" data-release={c.id} data-over={over?.to === c.id} aria-label={c.name}>
              <h2>{c.name} <span className="meta">{cards.length}</span></h2>
              <ul>
                {cards.map((i) => {
                  const slot = now.slots.get(i.id), wide = open === i.id;
                  return (
                    <li key={i.id} className="card" data-moving={ghost?.id === i.id} data-problem={now.problems.some((p) => p.kind !== 'weeks' && p.items[0] === i.id)} onPointerDown={(e) => start(e, i.id)}>
                      <div className="card-top">
                        <button type="button" className="card-head" aria-expanded={wide} onClick={() => setOpen(wide ? null : i.id)}>
                          <span className="card-title">{i.title}</span>
                          <span className="meta">{[i.priority && PRIORITIES[i.priority], SIZES[i.size], i.team, `$${cost(i, limits)}k`].filter(Boolean).join(', ')}{slot && `, ${when(slot)}`}</span>
                          {i.rule && <span className="meta">Rule: {i.rule}</span>}
                        </button>
                        <span className="grip" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M6 4h.01M6 8h.01M6 12h.01M10 4h.01M10 8h.01M10 12h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></span>
                      </div>
                      {wide && (
                        <div className="card-more">
                          {i.quote ? <div><q>{i.quote}</q><button type="button" className="link" onClick={() => show(i)}>{speaker(project, i)}, line {i.line}</button></div> : <p className="meta">Added by hand, so there is no quote behind it.</p>}
                          <SegmentedControl label="Size" size="sm" value={i.size} onChange={(size) => tweak(editItem(i.id, { size: size as Size }))} layout="fill">
                            {(Object.keys(SIZES) as Size[]).map((s) => <SegmentedControlItem key={s} value={s} label={SIZES[s]} />)}
                          </SegmentedControl>
                          <Details item={i} work={work} onEdit={(patch) => tweak(editItem(i.id, patch))} />
                          <Moves item={i} text={(to) => effect(items, limits, i.id, to, late).text} onMove={(to) => drop(i.id, to)} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {!cards.length && <p className="none">Drop work here</p>}
            </section>
          );
        })}
      </div>

      <form className="ask by-hand" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; const made = byHand(title.trim()); tweak((p) => ({ ...p, items: [...p.items, made] })); setTitle(''); setOpen(made.id); }}>
        <TextInput label="Add work that no one mentioned, or that was missed" value={title} onChange={setTitle} width="100%" placeholder="It starts in Later" /><Button label="Add" type="submit" isDisabled={!title.trim()} />
      </form>

      <div className="share">
        <Button label="Copy summary" size="sm" onClick={() => void share('Summary', summaryText(project, now))} />
        <Button label="Copy as table" size="sm" onClick={() => void share('Table', tableText(project))} />
        <span className="meta" role="status">{copied || 'The table pastes into Excel, Google Sheets or a Jira import file'}</span>
      </div>
      {ghost && <div className="ghost" style={{ transform: `translate(${Math.max(8, Math.min(ghost.x + 12, innerWidth - 300))}px, ${ghost.y + 16}px)` }}><b>{find(ghost.id).title}</b>{preview && <span>{preview.text}</span>}</div>}
    </div>
  );
}
