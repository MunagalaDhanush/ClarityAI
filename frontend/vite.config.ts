import { readFileSync, writeFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Hairline files are plain scripts. This turns them into modules without editing them. */
const hairline: Plugin = {
  name: 'hairline',
  transform(code, id) {
    if (id.endsWith('/hairline/kernel.js')) return { code: `${code}\nexport default HL;`, map: null };
    if (id.endsWith('/hairline/galley.js')) {
      return { code: `import HL from './kernel.js';\nlet made;\nconst hairline = (f) => { made = f; };\n${code}\nexport default made;`, map: null };
    }
  },
};
/** Some hosts reject a page that contains the raw replacement character, so write it as an escape. */
const escapeReplacement: Plugin = {
  name: 'escape-replacement',
  closeBundle() { const page = 'dist-single/index.html'; writeFileSync(page, readFileSync(page, 'utf8').split(String.fromCharCode(0xfffd)).join('\\uFFFD')); },
};

/** `npm run build:single` packs the whole site into one HTML file that works without a server. */
export default defineConfig(({ mode }) => ({
  plugins: [hairline, react(), ...(mode === 'single' ? [viteSingleFile(), escapeReplacement] : [])],
  server: { proxy: { '/api': 'http://localhost:8787' } },
  build: { chunkSizeWarningLimit: 1500 },
}));
