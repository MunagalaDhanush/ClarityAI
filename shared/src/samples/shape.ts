import type { Kind, Release, Size, Team } from '../types.js';

/** Every item points to the line that supports it: [meeting, line]. */
type Need = { id: string; title: string; at: [number, number]; quote: string; size: Size; team: Team; extra?: number; needs?: string[]; rule?: string; release?: Release; review?: true };
type Note = { kind: Exclude<Kind, 'requirement'>; title: string; at: [number, number]; quote: string; who?: string; due?: string };
export type Sample = {
  id: string; name: string; company: string; industry: string;
  limits: { budget: number; weeks: number; rate: number; people: Record<Team, number> };
  meetings: { title: string; date: string; text: string }[];
  needs: Need[]; notes: Note[];
  changes: { topic: string; steps: { at: [number, number]; text: string }[] }[];
  terms: Record<string, string>;
};
