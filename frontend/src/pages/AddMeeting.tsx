import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { FileInput } from '@astryxdesign/core/FileInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { fromFound, parse, suggest, type Found } from '@clarityai/shared/read';
import { useEffect, useMemo, useState } from 'react';
import type { Edit, Work } from '../hooks/useWork';
import { FREE_PLAN, readWithAI, type Health } from '../lib/api';

export function AddMeeting({ project, health, dropped, onDone, onCancel }: { project: Work; health: Health; dropped: File | null; onDone(edit: Edit): void; onCancel(): void }) {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [file, setFile] = useState<File | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lines = useMemo(() => parse(text), [text]);
  const people = [...new Set(lines.map((l) => l.speaker))];

  async function read(chosen: File | File[] | null) {
    const one = Array.isArray(chosen) ? chosen[0] ?? null : chosen;
    setFile(one); setError('');
    if (!one) return;
    const words = await one.text();
    if (!parse(words).length) return setError('No words were found in this file. Use a .txt, .vtt or .md transcript.');
    setText(words);
    setTitle((t) => t || one.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
  }
  useEffect(() => { if (dropped) void read(dropped); }, [dropped]);

  async function finish(ai: boolean) {
    const named = lines.map((l) => ({ ...l, speaker: names[l.speaker]?.trim() || l.speaker }));
    let found: Found[];
    if (ai) {
      setBusy(true); setError('');
      try { found = (await readWithAI(named, project.terms)).found; } catch (e) { setError(e instanceof Error ? e.message : 'Try again.'); return; } finally { setBusy(false); }
    } else found = suggest(named);
    const at = project.meetings.length, items = found.map((f, n) => fromFound(f, at, n));
    onDone((p) => ({ ...p, meetings: [...p.meetings, { title: title.trim() || 'Untitled meeting', date: date || new Date().toLocaleDateString('en-CA'), lines: named }], items: [...p.items, ...items] }));
  }
  return (
    <div className="add panel">
      {error && <Banner status="error" title={error} />}
      <FileInput label="Transcript file" mode="dropzone" accept=".txt,.vtt,.md" maxSize={2_000_000} value={file} onChange={(f) => void read(f)} placeholder="Drop a Zoom or Teams transcript here, or choose a file" />
      <TextArea label="Or paste the text" value={text} onChange={setText} rows={6} placeholder="Nora Blake: We need online booking by the spring." />
      {lines.length > 0 && <>
        <p role="status">{people.length === 1 ? 'One person' : `${people.length} people`}, {lines.length} {lines.length === 1 ? 'turn' : 'turns'}. Correct a name if it is wrong.</p>
        <div className="people">{people.slice(0, 12).map((n, k) => <TextInput key={n} label={`Speaker ${k + 1}`} value={names[n] ?? n} onChange={(v) => setNames({ ...names, [n]: v })} />)}</div>
        <div className="fields"><TextInput label="Meeting name" value={title} onChange={setTitle} width="100%" placeholder="Weekly check-in" /><label className="date"><span>Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label></div>
      </>}
      <div className="actions">
        {health.ai && <Button label="Find what matters with AI" variant="primary" isLoading={busy} isDisabled={!lines.length} onClick={() => void finish(true)} />}
        <Button label={health.ai ? 'Find without AI' : 'Find what matters'} variant={health.ai ? 'secondary' : 'primary'} isDisabled={!lines.length || busy} onClick={() => void finish(false)} />
        <Button label="Cancel" variant="ghost" onClick={onCancel} />
      </div>
      <p className="meta">{health.ai
        ? `With AI, the transcript is sent to ${health.model}. ${health.free ? `${FREE_PLAN} ` : ''}Findings without a real quote are removed. Without AI, nothing leaves this browser.`
        : 'Nothing leaves this browser. Findings come from signal phrases such as “we need” and “I’ll send”, so check each one and expect some to be missed.'}</p>
    </div>
  );
}
