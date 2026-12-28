import { PHRASES } from './phrases.js';
import type { Sample } from './samples/index.js';
import type { Item, Kind, Line, Project } from './types.js';

/**
 * Read a transcript. Accepts "Name: words", "Name (Role): words", Zoom and Teams files (.vtt),
 * and "[00:01:12] Name: words". Lines without a name join the person who was speaking.
 */
export function parse(raw: string): Line[] {
  const lines: Line[] = [];
  for (const row of raw.replace(/\r/g, '').split('\n')) {
    let text = row.trim().replace(/^\[?\(?\d{1,2}:\d{2}(?::\d{2})?(?:\.\d+)?\)?\]?\s*(?:-\s*)?/, '');
    if (!/[a-z]/i.test(text) || /^WEBVTT|-->|^NOTE\b/.test(row)) continue;
    const voice = /^<v ([^>]+)>(.*?)(?:<\/v>)?$/.exec(text);
    const named = voice ?? /^([A-Z][\w.'’-]*(?: [A-Z][\w.'’-]*){0,3})(?: \([^)]{1,40}\))?:\s+(.+)$/.exec(text);
    if (named) text = named[2].trim();
    const speaker = named ? tidy(named[1]) : '';
    let last = lines.at(-1);
    // A heading above the first speaker is not something anyone said.
    if (speaker && lines.length === 1 && last?.speaker === 'Unknown speaker') { lines.pop(); last = undefined; }
    if (last && (!speaker || speaker === last.speaker) && last.speaker) last.text += ` ${text}`;
    else lines.push({ number: lines.length + 1, speaker: speaker || 'Unknown speaker', text });
  }
  return lines;
}
const tidy = (name: string) => (name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[ '-])\w/g, (c) => c.toUpperCase()) : name);

/** Phrases that usually signal each kind of item. The first match wins. */
const CUES: [Kind, RegExp][] = [
  ['decision', /\b(?:we(?:'ve| have)? (?:decided|agreed)|agreed[,.]|it is decided|let's (?:go with|park|table)|park (?:that|this|it|them)|approved\b)/i],
  ['question', /^(?!.*\b(?:right|okay|ok)\?$)(?:\S+ ){3,}\S+\?$/i],
  ['risk', /\b(?:risk is|risk that|worried|concerned|slipping|might be .*late|retires?\b)/i],
  ['action', /\b(?:I'll|I will)\b(?! not)|\bplease\b|\bsend (?:it|me|them)\b/i],
  ['requirement', /\b(?:needs? (?:to|a|an|new)?|must|ha(?:s|ve) to|should|required?|I(?:'d| would) (?:like|love)|I want)\b/i],
];
const DUE = /\bby ((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|(?:the )?end of (?:the )?(?:day|week|month|quarter))\b/;
const sentences = (text: string) => text.match(/(?:[^.!?]|[.](?=\d))+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];

export type Found = { kind: Kind; line: number; quote: string; who: string; due: string; title?: string };
/** Suggest items by looking for signal phrases. No AI. It misses hints and can be wrong, so a person reviews every one. */
export function suggest(lines: Line[]): Found[] {
  return lines.flatMap((line) => {
    const seen = new Set<Kind>();
    return sentences(line.text).flatMap((quote) => {
      const kind = CUES.find(([, cue]) => cue.test(quote))?.[0];
      if (!kind || seen.has(kind) || quote.split(' ').length < 2) return [];
      seen.add(kind);
      return [{ kind, line: line.number, quote, who: kind === 'action' && /\bI(?:'ll| will)\b/.test(quote) ? line.speaker : '', due: DUE.exec(quote)?.[1] ?? '' }];
    });
  });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export type Piece = { text: string; term?: string };
/** Cut text into plain pieces and pieces with a known meaning. */
export function explain(text: string, terms: Record<string, string>): Piece[] {
  const known = { ...PHRASES, ...terms };
  const names = Object.keys(known).sort((a, b) => b.length - a.length);
  const lookup = new Map(names.map((n) => [n.toLowerCase(), known[n]]));
  return text.split(new RegExp(`\\b(${names.map(escape).join('|')})\\b`, 'gi')).filter(Boolean)
    .map((piece) => ({ text: piece, term: lookup.get(piece.toLowerCase()) }));
}
/** Short forms that no glossary explains. The analyst is asked, so nothing is guessed. */
const COMMON = new Set(['OK', 'US', 'UK', 'EU', 'TV', 'PC', 'ID', 'AM', 'PM', 'CEO', 'CFO', 'IT', 'HR', 'FAQ', 'PIN', 'PDF', 'II', 'III', 'IV', 'API', 'AI']);
export function unknown(lines: Line[], terms: Record<string, string>): string[] {
  const known = new Set(Object.keys(terms).map((t) => t.toUpperCase()));
  return [...new Set(lines.flatMap((l) => l.text.match(/\b[A-Z]{2,6}\b/g) ?? []))].filter((t) => !known.has(t) && !COMMON.has(t));
}

const blank = { who: '', due: '', done: false, size: 'M', team: 'Technology', extra: 0, needs: [], rule: '', release: 'later', status: 'review' } as const;
export const fromFound = (f: Found, meeting: number, n: number): Item => ({
  ...blank, needs: [], id: `m${meeting}-${n}`, kind: f.kind, title: (f.title || f.quote.replace(/[.]$/, '')).slice(0, 90), meeting, line: f.line, quote: f.quote, who: f.who, due: f.due,
});

/** Work that the analyst adds without a quote. */
export const byHand = (title: string): Item => ({ ...blank, needs: [], id: `hand-${Date.now()}`, kind: 'requirement', title, meeting: -1, line: 0, quote: '', status: 'accepted' });

export function open(s: Sample): Project {
  return {
    id: s.id, name: s.name, company: s.company, industry: s.industry, limits: s.limits, changes: s.changes, terms: s.terms,
    meetings: s.meetings.map((m) => ({ title: m.title, date: m.date, lines: parse(m.text) })),
    items: [
      ...s.needs.map((n): Item => ({ ...blank, id: n.id, kind: 'requirement', title: n.title, meeting: n.at[0], line: n.at[1], quote: n.quote, size: n.size, team: n.team, extra: n.extra ?? 0, needs: n.needs ?? [], rule: n.rule ?? '', release: n.release ?? (n.review ? 'later' : 'now'), status: n.review ? 'review' : 'accepted' })),
      ...s.notes.map((n, i): Item => ({ ...blank, needs: [], id: `note-${i}`, kind: n.kind, title: n.title, meeting: n.at[0], line: n.at[1], quote: n.quote, who: n.who ?? '', due: n.due ?? '', status: 'accepted' })),
    ],
  };
}
