import { useEffect, useRef } from 'react';
import figure from '../vendor/hairline/galley.js';
import HL from '../vendor/hairline/kernel.js';

/** The Hairline figure: point at a line and it lifts out of the tray. */
export function Galley() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    HL.inject(document);
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el);
    const mounted = figure.mount({ stage: el, svg, read: { textContent: '' } }, figure.range[1]);
    return () => { mounted.destroy(); svg.remove(); };
  }, []);
  return <div ref={stage} className="galley" data-hairline={figure.name} role="img" aria-label={figure.means} />;
}
