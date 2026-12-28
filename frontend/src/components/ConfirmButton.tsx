import { Button } from '@astryxdesign/core/Button';
import { useEffect, useState } from 'react';

/** For actions that cannot be undone: the first click asks, the second one does it. */
export function ConfirmButton({ label, ask, onConfirm }: { label: string; ask: string; onConfirm(): void }) {
  const [sure, setSure] = useState(false);
  useEffect(() => { if (!sure) return; const t = setTimeout(() => setSure(false), 4000); return () => clearTimeout(t); }, [sure]);
  return <span className="confirm" data-sure={sure} aria-live="polite"><Button label={sure ? ask : label} size="sm" variant="ghost" onClick={() => { if (sure) { setSure(false); onConfirm(); } else setSure(true); }} /></span>;
}
