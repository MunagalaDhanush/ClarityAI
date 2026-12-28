# Frontend

React and TypeScript, built with Vite.

```text
src/
├── App.tsx         Which project and page are open
├── pages/          One file for each page. plan/ has the board, timeline and flowchart,
│                   info/ has the privacy, terms and other footer pages
├── components/     Parts used by more than one page, plus the logo and theme button
├── hooks/          Project data (useWork), dragging (useDrag), light and dark (useTheme)
├── lib/            Calls to the backend, names shown on screen, copy and export
├── styles/         base (colors, logo), shell (frame), pages, plan, footer, companion
└── vendor/         Code by other people, unchanged except for the figure drawing
```

- **Colors** are at the top of `styles/base.css`, each with a light and a dark value. `styles/theme.ts` passes the main ones to Astryx.
- **Add a page:** create it in `pages/`, then add it to `PAGES`, `TITLES` and `steps` in `App.tsx`.
- **Every drag has a button** that does the same thing, for keyboards and small screens. Keep it that way.
- **Name and contact details** are in one place: `lib/owner.ts`. Change `updated` there when the privacy or terms text changes.
