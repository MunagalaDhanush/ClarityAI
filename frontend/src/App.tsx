import { Button } from '@astryxdesign/core/Button';
import { plan } from '@clarityai/shared/plan';
import type { Item } from '@clarityai/shared/types';
import { useCallback, useEffect, useState } from 'react';
import { Companion } from './components/Companion';
import { ConfirmButton } from './components/ConfirmButton';
import { DropZone } from './components/DropZone';
import { FooterLine } from './components/Footer';
import { ICONS } from './components/icons';
import { Palette } from './components/Palette';
import { Sidebar, type Step } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import type { Theme } from './hooks/useTheme';
import { useWork, type Edit, type Work } from './hooks/useWork';
import { health as getHealth, type Health } from './lib/api';
import { plural, workOf } from './lib/names';
import { AddMeeting } from './pages/AddMeeting';
import { Home } from './pages/Home';
import { InfoPage } from './pages/info/InfoPage';
import { INFO, type InfoId } from './pages/info/pages';
import { Meetings, type Focus } from './pages/Meetings';
import { Overview } from './pages/Overview';
import { PlanPage, VIEWS, type PlanView } from './pages/plan/PlanPage';
import { Review } from './pages/Review';
import { Todo } from './pages/Todo';

const PAGES = ['overview', 'meetings', 'review', 'plan', 'todo'] as const;
export type Page = (typeof PAGES)[number] | 'add';
const TITLES: Record<Page, string> = { overview: 'Overview', meetings: 'Meetings', review: 'Review', plan: 'Plan', todo: 'To do', add: 'Add a meeting' };

export function App({ theme, onTheme }: { theme: Theme; onTheme(): void }) {
  const { all, update, add, reset, undo, canUndo } = useWork();
  const [at, setAt] = useState<string | null>(null);
  const [page, setPage] = useState<Page>('overview');
  const [view, setView] = useState<PlanView>('board');
  const [focus, setFocus] = useState<Focus | null>(null);
  const [picked, setPicked] = useState<Item | null>(null);
  const [dropped, setDropped] = useState<File | null>(null);
  const [searching, setSearching] = useState(false);
  const [talk, setTalk] = useState<{ first: string } | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [info, setInfo] = useState<InfoId | null>(null);
  const [health, setHealth] = useState<Health>({ ai: false, model: null, free: false });
  const project = all.find((p) => p.id === at);
  const toggle = <ThemeToggle theme={theme} onToggle={onTheme} />;

  useEffect(() => { void getHealth().then(setHealth); }, []);
  // The open project and page are kept in the address, so a view can be linked to.
  useEffect(() => {
    const [id, name, part] = location.hash.slice(1).split('/');
    if (id === 'info' && name in INFO) return setInfo(name as InfoId);
    if (!all.some((p) => p.id === id)) return;
    setAt(id);
    if ((PAGES as readonly string[]).includes(name)) setPage(name as Page);
    if ((VIEWS as readonly string[]).includes(part)) setView(part as PlanView);
  }, []);
  useEffect(() => {
    try { history.replaceState(null, '', info ? `#info/${info}` : project ? `#${project.id}/${page}${page === 'plan' ? `/${view}` : ''}` : location.pathname + location.search); } catch { /* some embeds forbid this */ }
  }, [project?.id, page, view, info]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && project) { e.preventDefault(); setSearching(true); }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && project && !/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); undo(project.id); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  const go = (next: Page) => { setPage(next); setFocus(null); setSuggesting(false); setPicked(null); if (next !== 'add') setDropped(null); setSearching(false); scrollTo(0, 0); };
  const enter = (id: string, next: Page = 'overview') => { setAt(id); go(next); };
  const take = useCallback((file: File) => { setDropped(file); setPage('add'); }, []);

  /** The companion is there on every page. Moving to another project starts that project's own conversation. */
  const companion = (on: Work | null) => (talk
    ? <Companion key={on?.id ?? 'home'} project={on} page={on && !info ? page : 'home'} health={health} first={talk.first} onClose={() => setTalk(null)} onPage={(p) => { setInfo(null); go(p); }} onSuggest={() => { setInfo(null); go('plan'); setView('board'); setSuggesting(true); }} onLine={(at) => { setInfo(null); setPage('meetings'); setFocus({ ...at }); }} />
    : <button type="button" className="call" onClick={() => setTalk({ first: '' })}><ICONS.ask />Ask</button>);

  if (info) return (
    <div className="app">
      <div className="corner">{toggle}</div>
      <InfoPage id={info} back={project ? `Back to ${project.name}` : 'Back to projects'} onBack={() => setInfo(null)} onHome={() => { setInfo(null); setAt(null); }} onInfo={setInfo} />
      {companion(project ?? null)}
    </div>
  );
  if (!project) return (
    <div className="app">
      <div className="corner">{toggle}</div>
      <Home projects={all} onRestore={(p) => { add(p); enter(p.id); }} onInfo={setInfo} onOpen={enter} onCreate={(name) => {
        const id = `own-${Date.now()}`;
        add({ id, name, company: 'Your project', industry: '', limits: { budget: 100, weeks: 12, rate: 4, people: { Technology: 2, Compliance: 1, Operations: 1 } }, meetings: [], items: [], changes: [], terms: {}, late: {} });
        enter(id);
      }} />
      {companion(null)}
    </div>
  );

  const change = (edit: Edit) => update(project.id, edit);
  const show = (item: Focus) => { go('meetings'); setFocus({ id: item.id, meeting: item.meeting, line: item.line }); };
  const pick = (item: Item) => { go('plan'); setView('board'); setPicked(item); };
  const now = plan(project.items, project.limits, project.late);
  const review = project.items.filter((i) => i.status === 'review').length;
  const open = project.items.filter((i) => i.status === 'accepted' && !i.done && ['action', 'question', 'risk'].includes(i.kind)).length;
  const planned = workOf(project).filter((i) => i.release === 'now').length;
  const steps: Step[] = [
    { page: 'overview', name: 'Overview', note: 'What to do next', count: 0 },
    { page: 'meetings', name: 'Meetings', note: project.meetings.length ? plural(project.meetings.length, 'transcript') : 'Start here', count: 0 },
    { page: 'review', name: 'Review', note: review ? 'Waiting for you' : 'All checked', count: review },
    { page: 'plan', name: 'Plan', note: !planned ? 'Nothing planned' : now.problems.length ? 'Over a limit' : 'Fits the limits', count: now.problems.length },
    { page: 'todo', name: 'To do', note: open ? 'Still open' : 'All done', count: open },
  ];
  const own = project.id.startsWith('own-');
  return (
    <div className="app shell" data-talking={!!talk}>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); const c = document.getElementById('content'); c?.setAttribute('tabindex', '-1'); c?.focus(); }}>Skip to content</a>
      <Sidebar projects={all} project={project} page={page} steps={steps} onHome={() => setAt(null)} onProject={(id) => enter(id)} onPage={go} onSearch={() => setSearching(true)} />
      <div className="main">
        <header className="top">
          <div><h1>{TITLES[page]}</h1><p className="meta">{project.name}, {project.company}</p></div>
          {canUndo(project.id) && <Button label="Undo" size="sm" variant="ghost" onClick={() => undo(project.id)} />}
          <span className="wide"><ConfirmButton key={project.id} label={own ? 'Delete project' : 'Reset sample'} ask={own ? 'Delete it for good?' : 'Lose your changes?'} onConfirm={() => { if (own) setAt(null); reset(project.id); setPicked(null); }} /></span>
          {page !== 'add' && <Button label="Add a meeting" variant="primary" onClick={() => go('add')} />}
          {toggle}
        </header>
        <main id="content" className="page" key={project.id + page}>
          {page === 'overview' && <Overview project={project} onPage={go} onPick={pick} />}
          {page === 'meetings' && <Meetings project={project} change={change} focus={focus} onAdd={() => go('add')} />}
          {page === 'review' && <Review project={project} change={change} show={show} onAdd={() => go('add')} />}
          {page === 'plan' && <PlanPage project={project} change={change} show={show} view={view} onView={(v) => { setView(v); setPicked(null); }} focus={picked} onPick={pick} health={health} suggesting={suggesting} onSuggesting={setSuggesting} />}
          {page === 'todo' && <Todo project={project} change={change} show={show} />}
          {page === 'add' && <AddMeeting project={project} health={health} dropped={dropped} onCancel={() => go('overview')} onDone={(edit: (p: Work) => Work) => { change(edit); go('review'); }} />}
        </main>
        <FooterLine onInfo={setInfo} />
      </div>
      {searching && <Palette project={project} onAsk={(q) => { setSearching(false); setTalk({ first: q }); }} pages={steps.map((s) => ({ name: s.name, go: () => go(s.page) })).concat({ name: 'Add a meeting', go: () => go('add') })} onLine={(f) => { setSearching(false); show(f); }} onClose={() => setSearching(false)} />}
      {companion(project)}
      {page !== 'add' && <DropZone name={project.name} onFile={take} />}
    </div>
  );
}
