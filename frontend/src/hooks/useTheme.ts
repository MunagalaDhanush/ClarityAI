import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'clarityai-theme';

/** The visitor's choice wins, then the host page's, then the device's. */
function first(): Theme {
  try { const saved = localStorage.getItem(KEY); if (saved === 'light' || saved === 'dark') return saved; } catch { /* not allowed here */ }
  const host = document.documentElement.dataset.theme;
  return host === 'light' || host === 'dark' ? host : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(first);
  useEffect(() => { document.documentElement.style.colorScheme = theme; }, [theme]);
  const toggle = () => setTheme((t) => {
    const next = t === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* not allowed here */ }
    return next;
  });
  return { theme, toggle };
}
