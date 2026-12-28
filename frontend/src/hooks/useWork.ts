import { open } from '@clarityai/shared/read';
import { samples } from '@clarityai/shared/samples';
import type { Item, Project } from '@clarityai/shared/types';
import { useEffect, useState } from 'react';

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
  // Deleting everything also forgets what is in memory, so nothing is saved again before the page reloads.
  useEffect(() => { const wipe = () => setAll(fresh()); addEventListener('clarityai-delete', wipe); return () => removeEventListener('clarityai-delete', wipe); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* not allowed here */ } }, [all]);
  return {
    all,
    update: (id: string, edit: Edit) => setAll((ps) => ps.map((p) => (p.id === id ? edit(p) : p))),
    add: (p: Work) => setAll((ps) => [...ps, p]),
    /** A sample goes back to how it started. A project of your own is deleted. */
    reset: (id: string) => setAll((ps) => { const s = fresh().find((f) => f.id === id); return s ? ps.map((p) => (p.id === id ? s : p)) : ps.filter((p) => p.id !== id); }),
  };
}

export const editItem = (id: string, patch: Partial<Item>): Edit => (p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
