import type { Theme } from '../hooks/useTheme';

/** Sun and moon in one drawing: the disc grows into a sun, or a second disc bites a moon out of it. */
export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle(): void }) {
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  return (
    <button type="button" className="glow" data-theme-now={theme} aria-label={label} title={label} onClick={onToggle}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <mask id="bite"><rect width="24" height="24" fill="#fff" /><circle className="glow-bite" cx="17" cy="8" r="6.5" fill="#000" /></mask>
        <circle className="glow-disc" cx="12" cy="12" r="8" mask="url(#bite)" />
        <g className="glow-rays">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 1.8v2.4" transform={`rotate(${a} 12 12)`} />)}</g>
      </svg>
    </button>
  );
}
