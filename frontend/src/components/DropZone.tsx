import { useEffect, useRef, useState } from 'react';

/** Lets a transcript be dropped anywhere on the page. */
export function DropZone({ name, onFile }: { name: string; onFile(file: File): void }) {
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  useEffect(() => {
    const files = (e: DragEvent) => e.dataTransfer?.types.includes('Files');
    const enter = (e: DragEvent) => { if (files(e)) { depth.current++; setOver(true); } };
    const leave = (e: DragEvent) => { if (files(e) && --depth.current <= 0) { depth.current = 0; setOver(false); } };
    const hover = (e: DragEvent) => { if (files(e)) e.preventDefault(); };
    const drop = (e: DragEvent) => { if (!files(e)) return; e.preventDefault(); depth.current = 0; setOver(false); const f = e.dataTransfer?.files[0]; if (f) onFile(f); };
    addEventListener('dragenter', enter); addEventListener('dragleave', leave); addEventListener('dragover', hover); addEventListener('drop', drop);
    return () => { removeEventListener('dragenter', enter); removeEventListener('dragleave', leave); removeEventListener('dragover', hover); removeEventListener('drop', drop); };
  }, [onFile]);
  return over ? <div className="dropzone"><p>Drop the transcript to add it to {name}</p></div> : null;
}
