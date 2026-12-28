import { Button } from '@astryxdesign/core/Button';
import { plan, weeksText } from '@clarityai/shared/plan';
import { unknown } from '@clarityai/shared/read';
import type { Item } from '@clarityai/shared/types';
import { useMemo } from 'react';
import type { Page } from '../App';
import { Journey } from '../components/Journey';
import { Meters } from '../components/Meters';
import { ShareSave } from '../components/ShareSave';
import { Timeline } from '../components/Timeline';
import type { Work } from '../hooks/useWork';
import { day, plural, workOf } from '../lib/names';

type Next = { title: string; why: string; button: string; go: Page };

/** The most useful things to do now, most urgent first. Worked out from the project, so it is never out of date. */
function nextSteps(p: Work, problems: string[]): Next[] {
  const list: Next[] = [];
  const review = p.items.filter((i) => i.status === 'review').length;
  const terms = new Set(p.meetings.flatMap((m) => unknown(m.lines, p.terms))).size;
  const open = p.items.filter((i) => i.status === 'accepted' && !i.done && i.kind === 'question').length;
  const todo = p.items.filter((i) => i.status === 'accepted' && !i.done && i.kind === 'action').length;
  if (!p.meetings.length) list.push({ title: 'Add your first meeting', why: 'Drop a transcript anywhere on this page, or paste the text.', button: 'Add a meeting', go: 'add' });
  if (problems.length) list.push({ title: 'Bring the release back inside its limits', why: `${problems.join('. ')}.`, button: 'Open the plan', go: 'plan' });
  if (review) list.push({ title: `Check ${plural(review, 'finding')}`, why: 'Nothing enters the plan until you accept it.', button: 'Start reviewing', go: 'review' });
  if (terms) list.push({ title: `Explain ${plural(terms, 'term')}`, why: 'These short forms are not in the glossary, so they were not guessed.', button: 'See the terms', go: 'meetings' });
  if (open) list.push({ title: `Get answers to ${plural(open, 'question')}`, why: 'They came up in a meeting and are not marked as answered.', button: 'See the questions', go: 'todo' });
  if (todo) list.push({ title: `Follow up on ${plural(todo, 'promise')}`, why: 'People said they would do these.', button: 'See who owes what', go: 'todo' });
  if (!list.length) list.push({ title: 'You are up to date', why: 'Add the next meeting when it happens.', button: 'Add a meeting', go: 'add' });
  return list;
}

export function Overview({ project, onPage, onPick }: { project: Work; onPage(p: Page): void; onPick(item: Item): void }) {
  const now = useMemo(() => plan(project.items, project.limits, project.late), [project]);
  const [first, ...rest] = nextSteps(project, now.problems.map((p) => p.text));
  const work = workOf(project), spare = project.limits.weeks - now.weeks;
  return (
    <div className="overview">
      <section className="next">
        <h2>Do this next</h2>
        <p className="next-title">{first.title}</p>
        <p>{first.why}</p>
        <Button label={first.button} variant="primary" size="lg" onClick={() => onPage(first.go)} />
        {rest.length > 0 && <ul>{rest.slice(0, 3).map((n) => <li key={n.title}><button type="button" onClick={() => onPage(n.go)}>{n.title}</button></li>)}</ul>}
      </section>
      <section className="panel health">
        <h2>This release</h2>
        <p className="health-word" data-bad={now.problems.length > 0}>{!work.some((i) => i.release === 'now') ? 'Nothing planned yet' : now.problems.length ? 'Needs a decision' : 'On track'}</p>
        <p className="meta">{now.weeks ? (spare >= 0 ? `Ready after ${weeksText(now.weeks)}, with ${weeksText(spare)} to spare` : `Ready after ${weeksText(now.weeks)}, ${weeksText(-spare)} late`) : 'Accept findings and move them into this release'}</p>
        <Meters limits={project.limits} plan={now} />
      </section>
      {project.items.length > 0 && <section className="panel wide-panel"><header><h2>Where everything went</h2><p className="meta">Choose a part to open it</p></header><Journey project={project} onOpen={onPage} /></section>}
      {now.weeks > 0 && <section className="panel wide-panel"><header><h2>Who works on what, and when</h2><p className="meta">Weeks from the start. Marked work decides the finish date</p></header><Timeline items={work} plan={now} limits={project.limits} onPick={onPick} /></section>}
      {project.changes.length > 0 && <section className="panel wide-panel changes"><h2>What changed between meetings</h2>{project.changes.map((c) => <div key={c.topic}><h3>{c.topic}</h3><ol>{c.steps.map((s, n) => <li key={n}><span>{s.text}</span><span className="meta">{day(project.meetings[s.at[0]].date)}</span></li>)}</ol></div>)}</section>}
      {project.meetings.length > 0 && <ShareSave project={project} plan={now} />}
    </div>
  );
}
