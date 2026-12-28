import { Button } from '@astryxdesign/core/Button';
import { apply, arrange, judgeByWords, type Change, type Judgement } from '@clarityai/shared/arrange';
import { plan, weeksText, type Plan } from '@clarityai/shared/plan';
import { useMemo, useRef, useEffect, useState } from 'react';
import type { PageProps } from '../../hooks/useWork';
import { FREE_PLAN, judgeWithAI, type Health } from '../../lib/api';
import { PRIORITIES, releaseName, SIZES, workOf } from '../../lib/names';

const fit = (p: Plan) => (p.problems.length ? p.problems.map((x) => x.text).join('. ') : 'Fits every limit');

/** A plan to consider. Every change has a reason and a tick box, and nothing happens until "Use" is chosen. */
export function Suggest({ project, change, show, health, onClose }: PageProps & { health: Health; onClose(): void }) {
  const { items, limits, late, meetings } = project;
  const [judged, setJudged] = useState<Judgement[] | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.focus(); }, []);
  const work = workOf(project), title = (id: string) => items.find((i) => i.id === id)?.title ?? '';
  const words = useMemo(() => judgeByWords(work, meetings), [items, meetings]);
  // Where the AI gave no usable reason, the simple rules fill in.
  const all = useMemo(() => words.map((w) => judged?.find((j) => j.id === w.id) ?? w), [words, judged]);
  const idea = useMemo(() => arrange(items, limits, all, late), [items, limits, late, all]);
  const used = idea.changes.filter((c) => !off.includes(c.id));
  const after = useMemo(() => plan(apply(items, used), limits, late), [items, limits, late, idea, off]);

  async function read() {
    setBusy(true); setError('');
    try { setJudged((await judgeWithAI(work, meetings)).judged); setOff([]); } catch (e) { setError(e instanceof Error ? e.message : 'Try again.'); } finally { setBusy(false); }
  }
  const what = ({ id, patch }: Change) => {
    const i = items.find((x) => x.id === id)!;
    return [
      patch.release && `Move to ${releaseName(patch.release).toLowerCase()}`, patch.size && `Size ${SIZES[i.size].toLowerCase()} to ${SIZES[patch.size].toLowerCase()}`,
      patch.team && `Team ${i.team} to ${patch.team}`, patch.needs && `Wait for ${patch.needs.filter((n) => !i.needs.includes(n)).map((n) => `“${title(n)}”`).join(' and ')}`,
    ].filter(Boolean).join('. ');
  };
  return (
    <section className="panel suggest" aria-labelledby="suggest-title">
      <header><h2 id="suggest-title" ref={top} tabIndex={-1}>A plan to consider</h2><button type="button" className="link" onClick={onClose}>Close</button></header>
      {!work.length ? <p>Accept some findings first. Then there is work to arrange.</p> : <>
        <p>{judged ? `${health.model} judged how important each piece of work is.` : 'Importance comes from the rules and from phrases such as “must” and “can wait”.'} The app then looked for the most important work that fits your limits.</p>
        {health.ai && <div className="suggest-ai"><Button label={judged ? 'Read the meetings again' : 'Read the meetings with AI'} size="sm" variant={judged ? 'secondary' : 'primary'} isLoading={busy} onClick={() => void read()} /><p className="meta">This sends the project’s meetings and work to {health.model}. {health.free && FREE_PLAN}</p></div>}
        {error && <p className="bad" role="alert">{error}</p>}
        <table>
          <thead><tr><td /><th scope="col">Now</th><th scope="col">With the ticked changes</th></tr></thead>
          <tbody>
            <tr><th scope="row">Cost</th><td>${idea.before.cost}k</td><td>${after.cost}k of ${limits.budget}k</td></tr>
            <tr><th scope="row">Time</th><td>{weeksText(idea.before.weeks)}</td><td>{weeksText(after.weeks)} of {limits.weeks}</td></tr>
            <tr><th scope="row">Result</th><td className={idea.before.problems.length ? 'bad' : undefined}>{fit(idea.before)}</td><td className={after.problems.length ? 'bad' : undefined} role="status">{fit(after)}</td></tr>
          </tbody>
        </table>
        {idea.changes.length ? <ul>{idea.changes.map((c) => (
          <li key={c.id}>
            <label><input type="checkbox" checked={!off.includes(c.id)} onChange={(e) => setOff(e.target.checked ? off.filter((x) => x !== c.id) : [...off, c.id])} /><span><b>{title(c.id)}</b> {what(c)}</span></label>
            <p className="meta">{PRIORITIES[c.judged.priority]}. {c.judged.why}. {c.judged.quote && <button type="button" className="link" onClick={() => show({ ...items.find((i) => i.id === c.id)!, meeting: c.judged.meeting, line: c.judged.line })}>See the words</button>}</p>
          </li>
        ))}</ul> : <p>Your plan already holds the most important work that fits. There is nothing to change.</p>}
        {idea.left.length > 0 && <p>These must-haves do not fit in this release: {idea.left.map((id) => `“${title(id)}”`).join(', ')}. A higher budget, more time or more people would be needed.</p>}
        <div className="actions">
          {idea.changes.length > 0 && <Button label={used.length === 1 ? 'Use 1 change' : `Use ${used.length} changes`} variant="primary" isDisabled={!used.length} onClick={() => { change((p) => ({ ...p, items: apply(p.items, used) })); onClose(); }} />}
          <Button label="Keep my plan" onClick={onClose} />
        </div>
      </>}
    </section>
  );
}
