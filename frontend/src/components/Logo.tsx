/** The mark: a C for clarity, with one highlighted line leaving it. What was said on the left, what happens next on the right. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path className="mark-c" d="M21.7 9.2a9 9 0 1 0 0 13.6" />
      <rect className="mark-line" x="13.5" y="13.6" width="15" height="4.8" rx="2.4" />
    </svg>
  );
}
export const Logo = ({ size }: { size?: number }) => <span className="logo"><Mark size={size} /><span className="logo-name">Clarity<span>AI</span></span></span>;
