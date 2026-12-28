import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

/** Paper, ink and one highlighter. Each pair is [light, dark]. */
export const theme = defineTheme({
  name: 'clarity',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': ['#f6f6f4', '#141413'],
    '--color-background-surface': ['#ffffff', '#1b1b19'],
    '--color-background-card': ['#ffffff', '#1b1b19'],
    '--color-background-muted': ['#efefec', '#262624'],
    '--color-text-primary': ['#1a1a17', '#ecece7'],
    '--color-text-secondary': ['#575751', '#a9a9a1'],
    '--color-accent': ['#1a1a17', '#ecece7'],
    '--color-on-accent': ['#ffffff', '#1a1a17'],
    '--font-family-body': "'Instrument Sans Variable', system-ui, sans-serif",
    '--font-family-heading': "'Instrument Sans Variable', system-ui, sans-serif",
  },
});
