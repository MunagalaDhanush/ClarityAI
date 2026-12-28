/** Line icons, 18 px with a 1.5 px stroke. */
const draw = (d: string) => () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const ICONS = {
  overview: draw('M4 4h7v9H4zM13 4h7v5h-7zM13 12h7v8h-7zM4 16h7v4H4z'),
  meetings: draw('M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5'),
  review: draw('M4 6h9M4 12h6M4 18h6M13 16l3 3 5-6'),
  plan: draw('M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z'),
  todo: draw('M12 3a9 9 0 1 0 9 9M8.5 11.5L12 15l8.5-9'),
  search: draw('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5'),
  ask: draw('M4 5h16v12H11l-5 4v-4H4zM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.2M12 14.8h.01'),
  home: draw('M15 5l-7 7 7 7'),
};
