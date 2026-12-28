import type { Plan } from '@clarityai/shared/plan';
import type { Item, Limits, Team } from '@clarityai/shared/types';
import { when } from '../lib/names';

/** One lane for each team, with the deadline as a line. Marked bars decide the finish date. */
export function Timeline({ items, plan, limits, onPick }: { items: Item[]; plan: Plan; limits: Limits; onPick?(item: Item): void }) {
  const span = Math.max(plan.weeks, limits.weeks) * 1.04;
  const pc = (n: number) => `${(n / span) * 100}%`;
  const step = span > 26 ? 4 : span > 13 ? 2 : 1;
  const teams = (Object.keys(limits.people) as Team[]).filter((t) => items.some((i) => i.team === t && plan.slots.has(i.id)));
  if (!teams.length) return <p className="none">Nothing is in this release yet.</p>;
  return (
    <div className="timeline" tabIndex={0} role="region" aria-label="Timeline of this release">
      <div className="timeline-in">
        <div className="weeks" aria-hidden="true">{Array.from({ length: Math.floor(span / step) + 1 }, (_, n) => <span key={n} style={{ left: pc(n * step) }}>{n * step || 'Start'}</span>)}</div>
        {teams.map((team) => (
          <div key={team} className="lane">
            <span className="lane-name">{team}<span className="meta">{limits.people[team]} {limits.people[team] === 1 ? 'person' : 'people'}</span></span>
            <div className="track">
              {items.filter((i) => i.team === team && plan.slots.has(i.id)).map((i) => {
                const slot = plan.slots.get(i.id)!;
                return <button key={i.id} type="button" className="span" data-chain={plan.chain.has(i.id)} style={{ left: pc(slot.start), width: `calc(${pc(slot.end - slot.start)} - 3px)` }} title={`${i.title}, ${when(slot)}`} aria-label={`${i.title}, ${when(slot)}`} onClick={() => onPick?.(i)}><span>{i.title}</span></button>;
              })}
            </div>
          </div>
        ))}
        <div className="deadline" data-late={plan.weeks > limits.weeks + 1e-9} style={{ ['--at' as string]: limits.weeks / span }}><span>Deadline</span></div>
      </div>
    </div>
  );
}
