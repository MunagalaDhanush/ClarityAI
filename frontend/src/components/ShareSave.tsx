import { Button } from '@astryxdesign/core/Button';
import type { Plan } from '@clarityai/shared/plan';
import { useState } from 'react';
import type { Work } from '../hooks/useWork';
import { backupText } from '../lib/backup';
import { copy } from '../lib/copy';
import { download, fileName } from '../lib/download';
import { agendaText, csvText, documentText, followUpText, summaryText } from '../lib/export';

/** Everything that leaves the app: messages to paste, files to download, and a copy to keep. */
export function ShareSave({ project: p, plan }: { project: Work; plan: Plan }) {
  const [done, setDone] = useState('');
  const paste = async (what: string, text: string) => setDone((await copy(text)) ? `${what} copied` : 'Copying is blocked in this browser');
  const save = (what: string, end: string, text: string, type: string) => { download(fileName(p.name, what, end), text, type); setDone('Check your downloads'); };
  return (
    <section className="panel wide-panel share-save">
      <header><h2>Share and save</h2><p className="meta" role="status">{done}</p></header>
      <div>
        <div><h3>Copy a message</h3><div><Button label="Status update" size="sm" onClick={() => void paste('Status update', summaryText(p, plan))} /><Button label="Next agenda" size="sm" onClick={() => void paste('Agenda', agendaText(p, plan))} /><Button label="Follow-ups" size="sm" onClick={() => void paste('Follow-ups', followUpText(p))} /></div></div>
        <div><h3>Download</h3><div><Button label="Requirements" size="sm" onClick={() => save('requirements', 'md', documentText(p, plan), 'text/markdown')} /><Button label="Table" size="sm" onClick={() => save('table', 'csv', csvText(p), 'text/csv')} /></div></div>
        <div><h3>Keep it safe</h3><div><Button label="Save a copy" size="sm" onClick={() => save('copy', 'json', backupText(p), 'application/json')} /></div><p className="meta">This project lives in this browser. Open the copy from the home page, on any computer.</p></div>
      </div>
    </section>
  );
}
