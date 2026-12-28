import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { effect } from '@clarityai/shared/plan';
import type { Item, Kind, Size, Status, Team } from '@clarityai/shared/types';
import { editItem as edit, type PageProps } from '../hooks/useWork';
import { day, KINDS, SIZES, speaker } from '../lib/names';

export function Review({ project, change, show, onAdd }: PageProps & { onAdd(): void }) {
  const [last, setLast] = useState<Item | null>(null);
  const list = project.items.filter((i) => i.status === 'review');
  const settle = (i: Item, status: Status) => { setLast({ ...i, status }); change(edit(i.id, { status })); };
  const undo = last && <p className="undo" role="status">{last.status === 'accepted' ? 'Accepted' : 'Dismissed'} “{last.title}”. <button type="button" className="link" onClick={() => { change(edit(last.id, { status: 'review' })); setLast(null); }}>Undo</button></p>;
  if (!list.length) return <div className="blank">{undo}<p>Nothing to review. New meetings put their findings here, and nothing enters the plan until you accept it.</p><Button label="Add a meeting" onClick={onAdd} /></div>;
  return (
    <div className="review">
      <header><h2>{list.length === 1 ? 'One finding' : `${list.length} findings`} to check</h2>{list.length > 1 && <Button label="Accept all" size="sm" onClick={() => change((p) => ({ ...p, items: p.items.map((i) => (i.status === 'review' ? { ...i, status: 'accepted' } : i)) }))} />}</header>
      {undo}
      <ul>
        {list.map((i) => (
          <li key={i.id}>
            <div className="heard"><q>{i.quote}</q><button type="button" className="link" onClick={() => show(i)}>{speaker(project, i)}, {project.meetings[i.meeting] && day(project.meetings[i.meeting].date)}</button></div>
            <div className="fields">
              <Selector label="Type" value={i.kind} onChange={(kind: string) => change(edit(i.id, { kind: kind as Kind }))} options={Object.entries(KINDS).map(([value, label]) => ({ value, label }))} />
              <TextInput label="Title" value={i.title} onChange={(title) => change(edit(i.id, { title }))} width="100%" />
              {i.kind === 'action' && <><TextInput label="Owner" value={i.who} onChange={(who) => change(edit(i.id, { who }))} /><TextInput label="Due" value={i.due} onChange={(due) => change(edit(i.id, { due }))} /></>}
            </div>
            {i.kind === 'requirement' && <>
              <div className="fields">
                <SegmentedControl label="Size" value={i.size} onChange={(size) => change(edit(i.id, { size: size as Size }))}>{(Object.keys(SIZES) as Size[]).map((s) => <SegmentedControlItem key={s} value={s} label={SIZES[s]} />)}</SegmentedControl>
                <Selector label="Team" isLabelHidden value={i.team} onChange={(team: string) => change(edit(i.id, { team: team as Team }))} options={['Technology', 'Compliance', 'Operations']} />
              </div>
              <p className="meta">In this release it would mean: {effect(project.items.map((o) => (o.id === i.id ? { ...o, status: 'accepted' as const, release: 'later' as const } : o)), project.limits, i.id, 'now', project.late).text}</p>
            </>}
            <div className="actions"><Button label="Accept" variant="primary" onClick={() => settle(i, 'accepted')} /><Button label="Dismiss" onClick={() => settle(i, 'rejected')} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
