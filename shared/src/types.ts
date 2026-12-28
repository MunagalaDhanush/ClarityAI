export type Kind = 'requirement' | 'decision' | 'action' | 'question' | 'risk';
export type Size = 'S' | 'M' | 'L' | 'XL';
export type Team = 'Technology' | 'Compliance' | 'Operations';
export type Release = 'now' | 'next' | 'later';
export type Priority = 'must' | 'should' | 'could';
export type PageName = 'home' | 'overview' | 'meetings' | 'review' | 'plan' | 'todo' | 'add';
export type Status = 'review' | 'accepted' | 'rejected';
export type Item = {
  id: string; kind: Kind; title: string; meeting: number; line: number; quote: string; status: Status;
  who: string; due: string; done: boolean;
  size: Size; team: Team; extra: number; needs: string[]; rule: string; release: Release;
  /** Set by a person or by an accepted suggestion. */
  priority?: Priority;
};
export type Limits = { budget: number; weeks: number; rate: number; people: Record<Team, number> };
export type Line = { number: number; speaker: string; text: string };
export type Meeting = { title: string; date: string; lines: Line[] };
export type Project = {
  id: string; name: string; company: string; industry: string; limits: Limits; meetings: Meeting[]; items: Item[];
  changes: { topic: string; steps: { at: [number, number]; text: string }[] }[]; terms: Record<string, string>;
};
