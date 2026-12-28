import { open } from '@clarityai/shared/read';
import { samples } from '@clarityai/shared/samples';
import type { Item, Project } from '@clarityai/shared/types';
import { useEffect, useRef, useState } from 'react';

/** A project plus the "what if this is late" delays set on the flowchart. */
export type Work = Project & { late: Record<string, number> };
export type Edit = (project: Work) => Work;
/** What every page of a project receives. */
export type PageProps = { project: Work; change(edit: Edit): void; show(item: Item): void };

const KEY = 'clarityai-1';
const fresh = (): Work[] => samples.map((s) => ({ ...open(s), late: {} }));

/** Saved in this browser only. Some embeds forbid storage, and then changes last until the page closes. */
function load(): Work[] {
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? ''); if (Array.isArray(saved) && saved.length) return saved; } catch { /* nothing saved */ }
  return fresh();
}

export function useWork() {
  const [all, setAll] = useState(load);
  const [past, setPast] = useState<Work[]>([]);
  const last = useRef({ id: '', at: 0 });
  /** Remember a project as it was. Typing makes many small edits, so edits within a second count as one. */
  const remember = (p?: Work) => {
    const fast = last.current.id === p?.id && Date.now() - last.current.at < 1_000;
    last.current = { id: p?.id ?? '', at: Date.now() };
    if (p && !fast) setPast((h) => [...h, p].slice(-30));
  };
  // Deleting everything also forgets what is in memory, so nothing is saved again before the page reloads.
  useEffect(() => { const wipe = () => setAll(fresh()); addEventListener('clarityai-delete', wipe); return () => removeEventListener('clarityai-delete', wipe); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* not allowed here */ } }, [all]);
  return {
    all,
    update: (id: string, edit: Edit) => { remember(all.find((p) => p.id === id)); setAll((ps) => ps.map((p) => (p.id === id ? edit(p) : p))); },
    /** Puts a project back to how it was before the last change. */
    canUndo: (id: string) => past.some((p) => p.id === id),
    undo: (id: string) => {
      const n = past.map((p) => p.id).lastIndexOf(id);
      if (n < 0) return;
      last.current = { id: '', at: 0 };
      setAll((ps) => ps.map((p) => (p.id === id ? past[n] : p)));
      setPast(past.filter((_, k) => k !== n));
    },
    add: (p: Work) => setAll((ps) => [...ps, p]),
    /** A sample goes back to how it started. A project of your own is deleted. */
    reset: (id: string) => { last.current = { id: '', at: 0 }; if (!id.startsWith('own-')) remember(all.find((p) => p.id === id)); setAll((ps) => { const s = fresh().find((f) => f.id === id); return s ? ps.map((p) => (p.id === id ? s : p)) : ps.filter((p) => p.id !== id); }); },
  };
}

export const editItem = (id: string, patch: Partial<Item>): Edit => (p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
