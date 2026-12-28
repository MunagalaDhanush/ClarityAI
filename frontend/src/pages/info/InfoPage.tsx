import { Button } from '@astryxdesign/core/Button';
import { useEffect, useRef } from 'react';
import { Footer } from '../../components/Footer';
import { Logo } from '../../components/Logo';
import { OWNER } from '../../lib/owner';
import { INFO, type InfoId } from './pages';

export function InfoPage({ id, back, onBack, onHome, onInfo }: { id: InfoId; back: string; onBack(): void; onHome(): void; onInfo(id: InfoId): void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { scrollTo(0, 0); title.current?.focus({ preventScroll: true }); const tabs = document.querySelector('.info > nav'), tab = tabs?.querySelector<HTMLElement>('[aria-current]'); if (tabs && tab) tabs.scrollLeft = tab.offsetLeft - 16; document.title = `${INFO[id].name}, ClarityAI`; return () => { document.title = 'ClarityAI'; }; }, [id]);
  return (
    <>
      <header className="info-top"><button type="button" className="info-logo" aria-label="ClarityAI, all projects" onClick={onHome}><Logo /></button><Button label={back} size="sm" onClick={onBack} /></header>
      <main className="info" id="content">
        <nav aria-label="Information">{(Object.keys(INFO) as InfoId[]).map((i) => <button key={i} type="button" aria-current={i === id ? 'page' : undefined} onClick={() => onInfo(i)}>{INFO[i].name}</button>)}</nav>
        <article><h1 ref={title} tabIndex={-1}>{INFO[id].name}</h1>{INFO[id].dated && <p className="meta">Last updated {OWNER.updated}</p>}{INFO[id].body}</article>
      </main>
      <Footer onInfo={onInfo} />
    </>
  );
}
