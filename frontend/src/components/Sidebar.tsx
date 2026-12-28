import { Selector } from '@astryxdesign/core/Selector';
import type { Page } from '../App';
import type { Work } from '../hooks/useWork';
import { ICONS } from './icons';
import { Logo } from './Logo';

export type Step = { page: Page; name: string; note: string; count: number };

/** The analyst's day from top to bottom. On a phone it becomes a bar at the bottom. */
export function Sidebar({ projects, project, page, steps, onHome, onProject, onPage, onSearch }: {
  projects: Work[]; project: Work; page: Page; steps: Step[]; onHome(): void; onProject(id: string): void; onPage(p: Page): void; onSearch(): void;
}) {
  return (
    <aside className="side">
      <button type="button" className="side-logo" aria-label="ClarityAI, all projects" onClick={onHome}><Logo /></button>
      <div className="side-project"><Selector label="Project" isLabelHidden value={project.id} onChange={(id: string) => onProject(id)} options={projects.map((p) => ({ value: p.id, label: p.name }))} /></div>
      <nav aria-label="Project">
        {steps.map((s) => {
          const Icon = ICONS[s.page as keyof typeof ICONS];
          return (
            <button key={s.page} type="button" className="step" aria-current={page === s.page ? 'page' : undefined} onClick={() => onPage(s.page)}>
              <Icon /><span className="step-name">{s.name}</span>{s.count > 0 && <span className="step-count" aria-label={`${s.count} waiting`}>{s.count}</span>}<span className="step-note">{s.note}</span>
            </button>
          );
        })}
      </nav>
      <button type="button" className="search" aria-label="Search" onClick={onSearch}><ICONS.search /><span>Search</span><kbd>Ctrl K</kbd></button>
    </aside>
  );
}
