import type { Meeting } from './types.js';

/** One thing one person said, with the meeting it belongs to. */
export type Turn = { id: string; meeting: number; title: string; date: string; line: number; speaker: string; text: string };

const STOP = new Set('a an and are as at be been but by can did do does for from had has have how i if in into is it its let me my no not of on or our out so than that the their them then there these they this to us was we were what when where which who why will with would you your'.split(' '));

/** Lowercase words without endings such as -s, -ed and -ing, so "records" matches "record". */
export function words(text: string): string[] {
  return (text.toLowerCase().replace(/(\d),(?=\d)/g, '$1').match(/[a-z]+|\d+(?:\.\d+)?/g) ?? [])
    .filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w)))
    .map((w) => (w.length > 4 ? w.replace(/(?:ies|ing|ed|es|s|e)$/, '') : w.replace(/s$/, '')));
}

/** What gets searched: the turn itself, who said it, and the meeting title. */
export const passage = (t: Turn) => `${t.title}. ${t.speaker}: ${t.text}`;

/** Keyword search (BM25). Rare words count more, and long turns do not win by length. */
export function keywordSearch(turns: Turn[]) {
  const docs = turns.map((t) => words(passage(t)));
  const mean = docs.reduce((n, d) => n + d.length, 0) / Math.max(1, docs.length);
  const seenIn = new Map<string, number>();
  for (const doc of docs) for (const w of new Set(doc)) seenIn.set(w, (seenIn.get(w) ?? 0) + 1);
  return (question: string): string[] => {
    const wanted = new Set(words(question));
    return docs
      .map((doc, i) => {
        let score = 0;
        for (const w of wanted) {
          const times = doc.filter((d) => d === w).length;
          const df = seenIn.get(w) ?? 0;
          if (times) score += Math.log(1 + (docs.length - df + 0.5) / (df + 0.5)) * ((times * 2.2) / (times + 1.2 * (0.25 + (0.75 * doc.length) / mean)));
        }
        return { id: turns[i].id, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.id);
  };
}

export type Hit = { id: string; keyword: number | null; meaning: number | null };

/** Merge rankings by position (reciprocal rank fusion). A turn that does well in both lists comes first. */
export function merge(keyword: string[], meaning: string[], count: number): Hit[] {
  const place = (list: string[], id: string) => { const i = list.indexOf(id); return i < 0 ? null : i + 1; };
  const score = (rank: number | null) => (rank ? 1 / (60 + rank) : 0);
  return [...new Set([...keyword.slice(0, 30), ...meaning.slice(0, 30)])]
    .map((id) => ({ id, keyword: place(keyword, id), meaning: place(meaning, id) }))
    .sort((a, b) => score(b.keyword) + score(b.meaning) - score(a.keyword) - score(a.meaning))
    .slice(0, count);
}

const plain = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').replace(/^[\s."']+|[\s."']+$/g, '');

/** True when the quote is really in the text. Punctuation style and case may differ, words may not. */
export const isQuoted = (quote: string, text: string, least = 8) => plain(quote).length >= least && plain(text).includes(plain(quote));

/** Every line of every meeting as one searchable list. */
export const turnsOf = (meetings: Meeting[]): Turn[] => meetings.flatMap((m, meeting) => m.lines.map((l) => ({ id: `${meeting}-${l.number}`, meeting, title: m.title, date: m.date, line: l.number, speaker: l.speaker, text: l.text })));
