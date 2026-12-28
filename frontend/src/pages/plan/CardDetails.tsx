import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { after } from '@clarityai/shared/plan';
import type { Item, Priority, Release, Team } from '@clarityai/shared/types';
import { PRIORITIES, RELEASES } from '../../lib/names';

/** Team, rule and what has to be finished first. Work that already waits for this item is not offered, so no loop can form. */
export function Details({ item, work, onEdit }: { item: Item; work: Item[]; onEdit(patch: Partial<Item>): void }) {
  const behind = after(work, item.id);
  const free = work.filter((o) => o.id !== item.id && !item.needs.includes(o.id) && !behind.has(o.id));
  return (
    <div className="details">
      <Selector label="Team" size="sm" value={item.team} onChange={(team: string) => onEdit({ team: team as Team })} options={['Technology', 'Compliance', 'Operations']} />
      <Selector label="Importance" size="sm" value={item.priority ?? ''} placeholder="Not set" onChange={(priority: string) => onEdit({ priority: priority as Priority })} options={(Object.keys(PRIORITIES) as Priority[]).map((p) => ({ value: p, label: PRIORITIES[p] }))} />
      <TextInput label="Rule it covers" size="sm" value={item.rule} onChange={(rule) => onEdit({ rule })} placeholder="None" />
      <div className="needs">
        <Selector label="Needs first" size="sm" value="" placeholder={free.length ? 'Choose work' : 'Nothing to choose'} onChange={(id: string) => onEdit({ needs: [...item.needs, id] })} options={free.map((o) => ({ value: o.id, label: o.title }))} />
        <ul>{item.needs.map((n) => work.find((o) => o.id === n)).filter((o) => !!o).map((o) => <li key={o.id}><span>{o.title}</span><button type="button" className="link" aria-label={`Remove ${o.title}`} onClick={() => onEdit({ needs: item.needs.filter((n) => n !== o.id) })}>Remove</button></li>)}</ul>
      </div>
    </div>
  );
}

/** The same moves as dragging, for a keyboard or a small screen. Says each effect once. */
export function Moves({ item, text, onMove }: { item: Item; text(to: Release): string; onMove(to: Release): void }) {
  const ways = RELEASES.filter((c) => c.id !== item.release).map((c) => ({ ...c, text: text(c.id) }));
  const same = ways[0].text === ways[1].text;
  return (
    <div className="moves">
      {ways.map((w) => <div key={w.id}><Button label={`Move to ${w.name.toLowerCase()}`} size="sm" onClick={() => onMove(w.id)} />{!same && <p className="meta">{w.text}</p>}</div>)}
      {same && <p className="meta">Either move: {ways[0].text}</p>}
    </div>
  );
}
