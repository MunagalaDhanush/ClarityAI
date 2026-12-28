import type { Kind, Project } from '@clarityai/shared/types';
import { KINDS, plural } from '../lib/names';

type Node = { id: string; name: string; n: number; x: number; y: number; h: number };
const W = 920, BAR = 10, GAP = 14, PLURAL: Record<Kind, string> = { requirement: 'Requirements', decision: 'Decisions', action: 'To-dos', question: 'Questions', risk: 'Risks' };

/** Where everything that was said ended up: meetings on the left, kinds in the middle, today's state on the right. */
export function Journey({ project, onOpen }: { project: Project; onOpen(page: 'meetings' | 'review' | 'plan' | 'todo'): void }) {
  const items = project.items.filter((i) => i.status !== 'rejected');
  if (!items.length) return null;
  const end = (i: (typeof items)[number]) => i.status === 'review' ? 'To review' : i.kind === 'requirement' ? { now: 'This release', next: 'Next release', later: 'Later' }[i.release] : i.kind === 'decision' ? 'Settled' : i.done ? 'Done' : 'Still open';
  const start = (i: (typeof items)[number]) => (i.meeting < 0 ? 'hand' : String(i.meeting));
  const lists: [string, string][][] = [
    [...project.meetings.map((m, n): [string, string] => [String(n), m.title.length > 24 ? `${m.title.slice(0, 23)}…` : m.title]), ['hand', 'Added by hand']],
    (Object.keys(KINDS) as Kind[]).map((k) => [k, PLURAL[k]]),
    ['This release', 'Next release', 'Later', 'To review', 'Settled', 'Still open', 'Done'].map((n) => [n, n]),
  ];
  const of = [start, (i: (typeof items)[number]) => i.kind as string, end];
  const used = lists.map((l, c) => l.map(([id, name]) => ({ id, name, n: items.filter((i) => of[c](i) === id).length })).filter((g) => g.n));
  const most = Math.max(...used.map((u) => u.length));
  const unit = Math.max(5, Math.min(12, 220 / items.length)), H = Math.max(items.length * unit + (most - 1) * GAP, most * 30) + 20;
  const columns: Node[][] = used.map((list, c) => {
    let y = (H - items.length * unit - (list.length - 1) * GAP) / 2;
    return list.map((g) => { const node = { ...g, x: [190, 462, 750][c], y, h: g.n * unit }; y += node.h + GAP; return node; });
  });
  const ribbons = [0, 1].flatMap((c) => {
    const out = new Map<string, number>(), into = new Map<string, number>();
    return columns[c].flatMap((a) => columns[c + 1].map((b) => {
      const n = items.filter((i) => of[c](i) === a.id && of[c + 1](i) === b.id).length;
      if (!n) return null;
      const y1 = a.y + (out.get(a.id) ?? 0), y2 = b.y + (into.get(b.id) ?? 0), h = n * unit, x1 = a.x + BAR, x2 = b.x, m = (x1 + x2) / 2;
      out.set(a.id, (out.get(a.id) ?? 0) + h); into.set(b.id, (into.get(b.id) ?? 0) + h);
      const hot = b.id === 'This release' || (c === 0 && b.id === 'requirement');
      return <path key={a.id + b.id} className="ribbon" data-hot={hot} d={`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}V${y2 + h}C${m} ${y2 + h} ${m} ${y1 + h} ${x1} ${y1 + h}Z`}><title>{`${a.name} to ${b.name}: ${n}`}</title></path>;
    }));
  });
  const go = (c: number, id: string) => onOpen(c === 0 ? 'meetings' : id === 'To review' ? 'review' : ['action', 'question', 'risk', 'Still open', 'Done'].includes(id) ? 'todo' : ['decision', 'Settled'].includes(id) ? 'meetings' : 'plan');
  return (
    <div className="journey" tabIndex={0} role="region" aria-label={`Where ${plural(items.length, 'finding')} went`}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 720 }}>
        {ribbons}
        {columns.flatMap((list, c) => list.map((g) => (
          <g key={c + g.id} className="stop" role="button" tabIndex={0} aria-label={`${g.name}, ${g.n}`} onClick={() => go(c, g.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(c, g.id); } }}>
            <rect x={c === 0 ? 0 : g.x} y={g.y - 5} width={c === 0 ? g.x + BAR : 170} height={Math.max(22, g.h + 10)} fill="transparent" />
            <rect className="stop-bar" data-hot={g.id === 'This release'} x={g.x} y={g.y} width={BAR} height={g.h} rx="3" />
            <text x={c === 0 ? g.x - 10 : g.x + BAR + 10} y={g.y + g.h / 2} dy="0.35em" textAnchor={c === 0 ? 'end' : 'start'}>{g.name} <tspan className="stop-n">{g.n}</tspan></text>
          </g>
        )))}
      </svg>
    </div>
  );
}
