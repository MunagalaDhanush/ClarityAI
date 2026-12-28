import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { plan, weeksText } from '@clarityai/shared/plan';
import type { Team } from '@clarityai/shared/types';
import { useState } from 'react';
import { Footer } from '../components/Footer';
import { Galley } from '../components/Galley';
import { Logo } from '../components/Logo';
import type { Work } from '../hooks/useWork';
import type { InfoId } from './info/pages';

/** A project's plan drawn very small: one row for each team. */
function Preview({ project }: { project: Work }) {
  const now = plan(project.items, project.limits, project.late), span = Math.max(now.weeks, project.limits.weeks, 1);
  const teams = Object.keys(project.limits.people) as Team[];
  return (
    <svg className="mini" viewBox="0 0 240 44" preserveAspectRatio="none" aria-hidden="true">
      {teams.map((t, y) => <rect key={t} className="mini-row" x="0" y={y * 16} width="240" height="12" rx="2" />)}
      {project.items.filter((i) => now.slots.has(i.id)).map((i) => { const s = now.slots.get(i.id)!; return <rect key={i.id} className="mini-bar" data-chain={now.chain.has(i.id)} x={(s.start / span) * 240} y={teams.indexOf(i.team) * 16} width={Math.max(2, ((s.end - s.start) / span) * 240 - 2)} height="12" rx="2" />; })}
    </svg>
  );
}

export function Home({ projects, onOpen, onCreate, onInfo }: { projects: Work[]; onInfo(id: InfoId): void; onOpen(id: string): void; onCreate(name: string): void }) {
  const [name, setName] = useState('');
  return (
    <>
    <main className="home" id="content">
      <section className="hero">
        <div>
          <Logo size={44} />
          <h1>From what was said to what happens next</h1>
          <p className="lead">Drop in a meeting transcript, check what was found, and drag it into a plan. You see what each choice does to cost, time and rules before you make it.</p>
          <form className="ask" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onCreate(name.trim()); }}>
            <TextInput label="Start your own project" value={name} onChange={setName} size="lg" placeholder="Project name" width="100%" /><Button label="Create" type="submit" variant="primary" size="lg" isDisabled={!name.trim()} />
          </form>
        </div>
        <Galley />
      </section>
      <section>
        <h2>Open a project</h2>
        <ul className="projects">
          {projects.map((p) => {
            const now = plan(p.items, p.limits, p.late), review = p.items.filter((i) => i.status === 'review').length;
            return (
              <li key={p.id}><button type="button" onClick={() => onOpen(p.id)}>
                <span className="card-title">{p.name}</span><span className="meta">{[p.company, p.industry].filter(Boolean).join(', ')}</span>
                <Preview project={p} />
                <span className="project-foot"><span data-bad={now.problems.length > 0}>{!now.weeks ? 'Nothing planned yet' : now.problems.length ? 'Needs a decision' : `On track, ${weeksText(now.weeks)}`}</span><span className="meta">{review ? `${review} to review` : ''}</span></span>
              </button></li>
            );
          })}
        </ul>
      </section>
    </main>
    <Footer onInfo={onInfo} />
    </>
  );
}
