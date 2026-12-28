import type { Release } from '@clarityai/shared/types';
import { useEffect, useRef, useState, type PointerEvent as Press } from 'react';

/** Drag with a mouse, pen or finger. The dragged card stays put and a copy follows the pointer. */
export function useDrag(onOver: (id: string, to: Release | null) => void, onDrop: (id: string, to: Release) => void) {
  const [ghost, setGhost] = useState<{ id: string; x: number; y: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  function start(e: Press<HTMLElement>, id: string) {
    const grip = (e.target as HTMLElement).closest('.grip');
    if (e.button !== 0 || (e.pointerType === 'touch' && !grip) || (!grip && (e.target as HTMLElement).closest('.card-more'))) return;
    const from = { x: e.clientX, y: e.clientY };
    let active = false, to: Release | null = null, y = e.clientY, frame = 0;
    const over = (x: number, top: number) => document.elementsFromPoint(x, top).map((n) => n.closest<HTMLElement>('[data-release]')).find(Boolean)?.dataset.release as Release | undefined;
    const edge = () => { if (y < 90) scrollBy(0, -10); else if (y > innerHeight - 70) scrollBy(0, 10); frame = requestAnimationFrame(edge); };
    const moved = (m: PointerEvent) => {
      if (!active && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 6) return;
      if (!active) { active = true; document.body.classList.add('dragging'); frame = requestAnimationFrame(edge); }
      m.preventDefault();
      y = m.clientY; setGhost({ id, x: m.clientX, y });
      const now = over(m.clientX, m.clientY) ?? null;
      if (now !== to) { to = now; onOver(id, to); }
    };
    const end = (drop: boolean) => {
      removeEventListener('pointermove', moved); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', key);
      cancelAnimationFrame(frame); document.body.classList.remove('dragging'); stop.current = null;
      setGhost(null); onOver(id, null);
      if (active) { addEventListener('click', swallow, { capture: true, once: true }); setTimeout(() => removeEventListener('click', swallow, true), 0); }
      if (drop && active && to) onDrop(id, to);
    };
    const swallow = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
    const up = () => end(true), cancel = () => end(false), key = (k: KeyboardEvent) => { if (k.key === 'Escape') end(false); };
    addEventListener('pointermove', moved, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', key);
    stop.current = cancel;
  }
  return { ghost, start };
}
