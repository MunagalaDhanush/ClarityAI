import { clinic } from './clinic.js';
import { bank } from './bank.js';
import { store } from './store.js';
import type { Sample } from './shape.js';

export type { Sample };
export const samples: Sample[] = [clinic, bank, store];
