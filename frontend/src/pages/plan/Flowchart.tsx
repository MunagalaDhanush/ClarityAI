import { Slider } from '@astryxdesign/core/Slider';
import { useMemo, useState } from 'react';
import { after, plan, round, weeksText } from '@clarityai/shared/plan';
import type { PageProps } from '../../hooks/useWork';
import { speaker } from '../../lib/names';

const W = 172, H = 80, GX = 36, GY = 16, PAD = 12;

/** The release as a flowchart. Work on the left has to finish before the work it points to. */
export function Flowchart({ project, change, show }: PageProps) {
  const { items, limits, late } = project;
  const work = items.filter((i) => i.kind === 'requirement' && i.status === 'accepted' && i.release === 'now');
  const now = useMemo(() => plan(items, limits, late), [items, limits, late]);
  const usual = useMemo(() => plan(items, limits), [items, limits]);
  const [picked, setPicked] = useState<string | null>(null);
  const item = work.find((i) => i.id === picked);
  const waiting = useMemo(() => (item ? after(work, item.id) : new Set<string>()), [items, picked]);

  const depth = new Map<string, number>();
  const level = (id: string, path: string[] = []): number => {
    if (depth.has(id)) return depth.get(id)!;
    const needs = work.find((i) => i.id === id)!.needs.filter((n) => work.some((i) => i.id === n) && !path.includes(n));
    const d = needs.length ? 1 + Math.max(...needs.map((n) => level(n, [...path, id]))) : 0;
    depth.set(id, d);
    return d;
  };
  work.forEach((i) => level(i.id));
  const columns: string[][] = [];
  const place = new Map<string, { x: number; y: number }>();
  for (const i of [...work].sort((a, b) => now.slots.get(a.id)!.start - now.slots.get(b.id)!.start)) (columns[depth.get(i.id)!] ??= []).push(i.id);
  const rows = Math.max(1, ...columns.map((c) => c.length)), height = PAD * 2 + rows * H + (rows - 1) * GY;
  columns.forEach((c, x) => c.forEach((id, y) => place.set(id, { x: PAD + x * (W + GX), y: (height - c.length * H - (c.length - 1) * GY) / 2 + y * (H + GY) })));
  const width = PAD * 2 + (columns.length + 1) * W + columns.length * GX, end = { x: PAD + columns.length * (W + GX), y: (height - H) / 2 };
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x - 6, y2 = b.y + H / 2, bend = Math.min(80, (x2 - x1) / 2);
    return `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
  };
  const lines = work.flatMap((i) => i.needs.filter((n) => place.has(n)).map((n) => ({ from: n, to: i.id, d: curve(place.get(n)!, place.get(i.id)!) })));
  const leaves = work.filter((i) => !work.some((o) => o.needs.includes(i.id)));

  if (!work.length) return <p className="blank">Nothing is in this release yet. Add work to it on the Plan tab and the flowchart appears here.</p>;
  const delay = item ? late[item.id] ?? 0 : 0;
  const slip = round(now.weeks - usual.weeks);
  const moved = work.filter((i) => i.id !== picked && now.slots.get(i.id)!.end > usual.slots.get(i.id)!.end + 0.01).length;
  return (
    <div className="flow">
      <div className="flow-body">
        <div className="chart" tabIndex={0} role="region" aria-label="Flowchart of this release">
          <div style={{ width, height, position: 'relative' }}>
            <svg width={width} height={height} aria-hidden="true">
              <defs><marker id="tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="context-stroke" /></marker></defs>
              {leaves.map((i) => <path key={i.id} className="edge quiet" data-dim={!!item && i.id !== picked && !waiting.has(i.id)} d={curve(place.get(i.id)!, end)} />)}
              {lines.map((l) => <path key={l.from + l.to} className="edge" data-dim={!!item && !((l.from === picked || waiting.has(l.from)) && waiting.has(l.to))} d={l.d} markerEnd="url(#tip)" />)}
            </svg>
            {work.map((i) => {
              const p = place.get(i.id)!, slot = now.slots.get(i.id)!;
              return (
                <button key={i.id} type="button" className="node" style={{ left: p.x, top: p.y, width: W, height: H }} aria-pressed={picked === i.id}
                  data-chain={now.chain.has(i.id)} data-dim={!!item && i.id !== picked && !waiting.has(i.id)} onClick={() => setPicked(picked === i.id ? null : i.id)}>
                  <span className="node-title">{i.title}</span><span className="meta">Done in week {Math.ceil(round(slot.end))}{late[i.id] ? `, ${weeksText(late[i.id])} late` : ''}</span>
                </button>
              );
            })}
            <div className="node end" data-late={now.weeks > limits.weeks} style={{ left: end.x, top: end.y, width: W, height: H }}><span className="node-title">Release ready</span><span className="meta">After {weeksText(now.weeks)}, limit {limits.weeks}</span></div>
          </div>
        </div>
        <aside className="flow-side" aria-label="What if">
          {item ? <>
            <h2>{item.title}</h2>
            {item.quote && <p><q>{item.quote}</q> <button type="button" className="link" onClick={() => show(item)}>{speaker(project, item)}, line {item.line}</button></p>}
            <Slider label="What if it takes longer?" value={delay} min={0} max={8} valueDisplay="text" formatValue={(n) => (n ? weeksText(n) : 'On time')}
              onChange={(n: number) => change((p) => ({ ...p, late: { ...p.late, [item.id]: n } }))} />
            <p role="status">{delay
              ? `${slip > 0 ? `The release finishes ${weeksText(slip)} later` : 'The release still finishes on time, because other work takes longer'}${now.weeks > limits.weeks ? `, which is ${weeksText(now.weeks - limits.weeks)} past the deadline` : ''}. ${moved} other ${moved === 1 ? 'item moves' : 'items move'}.`
              : waiting.size ? `${waiting.size} other ${waiting.size === 1 ? 'item waits' : 'items wait'} for this.` : 'Nothing else waits for this.'}</p>
            {waiting.size > 0 && <ul className="plain">{work.filter((i) => waiting.has(i.id)).map((i) => <li key={i.id}>{i.title}</li>)}</ul>}
            <p className="meta">A delay moves dates here. It does not add cost.</p>
          </> : <>
            <h2>What depends on what</h2>
            <p>Choose a box to see what waits for it, then try a delay.</p>
            <p><span className="key" /> Marked boxes decide the finish date, because of what they need or because one team does them in turn.</p>
          </>}
          {Object.values(late).some(Boolean) && <button type="button" className="link" onClick={() => change((p) => ({ ...p, late: {} }))}>Clear all delays</button>}
        </aside>
      </div>
    </div>
  );
}
