import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { plan } from '@clarityai/shared/plan';
import type { Item } from '@clarityai/shared/types';
import { useMemo } from 'react';
import { Meters } from '../../components/Meters';
import { Timeline } from '../../components/Timeline';
import type { PageProps } from '../../hooks/useWork';
import { workOf } from '../../lib/names';
import { Board } from './Board';
import type { Health } from '../../lib/api';
import { Flowchart } from './Flowchart';
import { Suggest } from './Suggest';

export const VIEWS = ['board', 'timeline', 'flowchart'] as const;
export type PlanView = (typeof VIEWS)[number];

/** One plan, three ways to look at it. */
export function PlanPage({ view, onView, focus, onPick, health, suggesting, onSuggesting, ...props }: PageProps & { health: Health; suggesting: boolean; onSuggesting(on: boolean): void; view: PlanView; onView(v: PlanView): void; focus: Item | null; onPick(item: Item): void }) {
  const { items, limits, late } = props.project;
  const now = useMemo(() => plan(items, limits, late), [items, limits, late]);
  return (
    <div className="plan-page">
      <div className="plan-top"><SegmentedControl label="View" value={view} onChange={(v) => onView(v as PlanView)}>
        <SegmentedControlItem value="board" label="Board" /><SegmentedControlItem value="timeline" label="Timeline" /><SegmentedControlItem value="flowchart" label="Flowchart" />
      </SegmentedControl>{!suggesting && <Button label="Suggest a plan" onClick={() => onSuggesting(true)} />}</div>
      {suggesting && <Suggest {...props} health={health} onClose={() => onSuggesting(false)} />}
      {view !== 'board' && <section className="limits" aria-label="Limits"><Meters limits={limits} plan={now} /></section>}
      {view === 'board' && <Board key={focus?.id} {...props} focus={focus} />}
      {view === 'timeline' && <section className="panel tall"><header><h2>Who works on what, and when</h2><p className="meta">Choose a bar to change it on the board. Marked work decides the finish date</p></header><Timeline items={workOf(props.project)} plan={now} limits={limits} onPick={onPick} /></section>}
      {view === 'flowchart' && <Flowchart {...props} />}
    </div>
  );
}
