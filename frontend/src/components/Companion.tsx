import { Button } from '@astryxdesign/core/Button';
import { facts, questionsFor } from '@clarityai/shared/context';
import { turnsOf } from '@clarityai/shared/search';
import type { PageName } from '@clarityai/shared/types';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Page } from '../App';
import type { Work } from '../hooks/useWork';
import { readyAnswer, searchAnswer } from '../lib/answer';
import { assist, FREE_PLAN, type Assistance, type Health } from '../lib/api';
import { day } from '../lib/names';
import type { Focus } from '../pages/Meetings';

const Figure = lazy(() => import('../vendor/particle-agent/ParticleAgent').then((m) => ({ default: m.ParticleAgent })));
/** Some browsers cannot draw the figure. The companion then works without it. */
const DRAWS = (() => { try { const gl = document.createElement('canvas').getContext('webgl'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return !!gl; } catch { return false; } })();
type Entry = { question: string; answer?: Assistance; note?: string };
const PLACES: Record<Assistance['action'], string> = { none: '', overview: 'Open the overview', meetings: 'Open the meetings', review: 'Open the review', plan: 'Open the plan', todo: 'Open the to-dos', add: 'Add a meeting', suggest: 'Suggest a plan' };

/** The conversation lasts until the tab closes. Each project has its own. */
function useSession(key: string) {
  const read = (): Entry[] => { try { const saved = JSON.parse(sessionStorage.getItem(key) ?? '[]'); return Array.isArray(saved) ? saved : []; } catch { return []; } };
  const [log, setLog] = useState(read);
  useEffect(() => { try { sessionStorage.setItem(key, JSON.stringify(log.filter((e) => e.answer || e.note).slice(-30))); } catch { /* not allowed here */ } }, [log, key]);
  return [log, setLog] as const;
}

/**
 * Help that knows the project. It reads the meetings, the plan and the help pages, shows where each answer comes from,
 * and never changes anything itself.
 */
export function Companion({ project, page, health, first, onPage, onSuggest, onLine, onClose }: {
  project: Work | null; page: PageName; health: Health; first: string; onPage(p: Page): void; onSuggest(): void; onLine(at: Focus): void; onClose(): void;
}) {
  const [log, setLog] = useSession(`clarityai-talk-${project?.id ?? 'home'}`);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [talking, setTalking] = useState(false);
  const end = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null), asked = useRef('');
  const ideas = useMemo(() => questionsFor(project, page), [project, page]);
  const turns = useMemo(() => (project ? turnsOf(project.meetings) : []), [project?.meetings]);
  const latest = log[log.length - 1];

  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log.length, busy]);
  useEffect(() => { if (!talking) return; const t = setTimeout(() => setTalking(false), 2600); return () => clearTimeout(t); }, [talking]);
  useEffect(() => { if (first && asked.current !== first) { asked.current = first; void ask(first); } }, [first]);

  async function ask(raw: string) {
    const question = raw.trim().slice(0, 500);
    if (question.length < 2 || busy) return;
    setText('');
    const finish = (entry: Partial<Entry>) => { setLog((l) => [...l.slice(0, -1), { question, ...entry }]); setTalking(true); box.current?.focus({ preventScroll: true }); };
    setLog((l) => [...l, { question }]);
    const ready = readyAnswer(question, project);
    if (ready) return finish({ answer: ready });
    if (!health.ai) return finish({ answer: searchAnswer(question, project), note: 'AI is not available here, so this is the closest match.' });
    setBusy(true);
    try {
      const history = log.filter((e) => e.answer?.statements.length).slice(-3).map((e) => ({ question: e.question, answer: e.answer!.statements.map((s) => s.text || s.quote).join(' ').slice(0, 2_000) }));
      const answer = await assist({ question, page, facts: project ? facts(project) : [], meetings: project?.meetings ?? [], history });
      finish({ answer });
    } catch (e) {
      finish({ answer: searchAnswer(question, project), note: `${e instanceof Error ? e.message : 'The AI did not answer.'} This is the closest match without AI.` });
    } finally { setBusy(false); }
  }
  const state = busy ? 'research' : talking ? 'speaking' : text ? 'listening' : 'idle';
  const next = busy ? [] : [...new Set([...(latest?.answer?.next ?? []), ...ideas])].filter((q) => !log.some((e) => e.question === q)).slice(0, 4);

  return (
    <aside className="companion" role="dialog" aria-label="Companion" onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <header>
        {DRAWS && <div className="agent" aria-hidden="true"><Suspense fallback={null}><Figure state={state} className="agent-root" /></Suspense></div>}
        <div className="companion-top"><h2>Companion</h2><span className="companion-tools">{log.length > 0 && <button type="button" className="link" disabled={busy} onClick={() => setLog([])}>Start again</button>}<button type="button" className="link" onClick={onClose}>Close</button></span></div>
      </header>
      <div className="chat" role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
        {!log.length && <p>Ask about {project ? `${project.name}, the plan or the app` : 'the app and how to start'}. Each answer shows where it comes from.</p>}
        {log.map((e, n) => (
          <div key={n} className="exchange">
            <p className="asked">{e.question}</p>
            {e.note && <p className="meta">{e.note}</p>}
            {e.answer?.statements.map((s, k) => {
              const turn = s.kind === 'said' ? turns.find((t) => t.id === s.id) : null;
              return (
                <div key={k} className="statement">
                  {s.text && <p>{s.text}</p>}
                  {turn ? <button type="button" className="source" onClick={() => onLine({ id: '', meeting: turn.meeting, line: turn.line })}><q>{s.quote}</q> <span className="meta">{turn.speaker}, {day(turn.date)}</span></button>
                    : <p className="meta">{s.kind === 'plan' ? 'From your plan' : s.kind === 'help' ? 'From the help' : 'From a meeting that has changed since'}</p>}
                </div>
              );
            })}
            {!!e.answer?.statements.length && !!e.answer.removed && <p className="meta">This may be incomplete. {e.answer.removed === 1 ? 'One statement was' : `${e.answer.removed} statements were`} left out because the source did not match.</p>}
            {e.answer && !e.answer.statements.length && <p>Nothing in the project or the help answers this. Try other words.</p>}
            {e.answer && e.answer.action !== 'none' && e.answer.action !== page && project && <Button label={PLACES[e.answer.action]} size="sm" onClick={() => (e.answer!.action === 'suggest' ? onSuggest() : onPage(e.answer!.action as Page))} />}
          </div>
        ))}
        {busy && <p className="meta" role="status">Reading the meetings and the plan</p>}
        <div ref={end} />
      </div>
      <div className="say">
        {next.length > 0 && <ul aria-label="Questions you can ask">{next.map((q) => <li key={q}><button type="button" onClick={() => void ask(q)}>{q}</button></li>)}</ul>}
        <form onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
          <textarea ref={box} rows={1} value={text} maxLength={500} aria-label="Your question" placeholder="Ask a question" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(text); } }} />
          <Button label="Ask" type="submit" variant="primary" isDisabled={text.trim().length < 2 || busy} />
        </form>
        <p className="meta">{health.ai ? `Questions and this project’s meetings go to ${health.model}. ${health.free ? FREE_PLAN : ''}` : 'Nothing leaves this browser.'}</p>
      </div>
    </aside>
  );
}
