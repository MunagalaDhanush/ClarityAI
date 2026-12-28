# Architecture

```mermaid
flowchart LR
  T[Transcript] --> R[shared/read.ts<br>speakers and lines]
  R --> P{AI on?}
  P -- no --> S[Signal phrases<br>in the browser]
  P -- yes --> B[backend<br>language model]
  B --> Q[Quote check<br>invented items removed]
  S --> V[Review<br>a person accepts or dismisses]
  Q --> V
  V --> E[shared/plan.ts<br>cost, time and rules]
  E --> U[Board, timeline, flowchart, overview]
```

## The three packages

**shared** has no interface and no network access. The same code runs in the browser and on the server, so both always agree.

| File | Job |
| --- | --- |
| `types.ts` | The shape of projects, meetings and items |
| `read.ts` | Reads transcripts, suggests findings, explains terms |
| `plan.ts` | Works out cost, time, rules and fixes |
| `arrange.ts` | Finds a release that holds the most important work and fits the limits |
| `context.ts` | Says the state of a project in sentences, and picks questions worth asking |
| `help.ts` | Questions and answers, used by the FAQ page and the companion |
| `search.ts` | Keyword search, merged rankings and the quote check |
| `phrases.ts` | Office phrases and their meanings |
| `samples/` | One file for each fictional company |

**frontend** holds the project data. It is saved in the visitor's browser and there is no database. Every change goes through `useWork`, and every number on screen is worked out again from that data.

**backend** has four routes and keeps nothing.

| Route | Job |
| --- | --- |
| `GET /api/health` | Says whether AI is set up |
| `POST /api/findings` | Reads one meeting with a language model |
| `POST /api/assist` | The companion. Answers from the project's meetings, plan and help (retrieval-augmented generation) |
| `POST /api/prioritize` | Judges how important each piece of work is |

## How AI answers stay tied to the meetings

1. The model must give a line number and a quote for every item.
2. Ordinary code looks for that quote in that line (`isQuoted` in `search.ts`).
3. An item without a real quote is removed.
4. A person reviews what is left.

This stops invented quotes. It does not prove that the model understood the quote, which is why step 4 exists.

## The companion

1. The planning engine writes the state of the project as sentences, such as "This release takes 10.7 weeks of 12". The model reads numbers and never works them out.
2. Search by keyword and by meaning picks the lines from the meetings. The help entries are added.
3. The model answers in short statements. Each one names a source and quotes it.
4. Code removes a statement if the quote is not in the source, or if it has a number that no cited source has.

Without AI, or when the AI fails, the companion shows the closest matches from the same sources.

## Suggest a plan

The work is split. The model (or a few simple rules without AI) judges importance, with a quote. The planning engine then builds the release: most important work first, together with what it needs and the rules that protect it, as long as everything fits. A priority that a person set always wins. Nothing changes until the user picks the changes.

## Choices worth knowing

- **Planning uses no AI.** The same plan always gives the same numbers, and every number can be explained.
- **Two ways to run the API.** `server.ts` runs it on your computer and answers that computer only. `vercel.ts` runs it online, where it accepts AI requests from the site itself only and limits each visitor. There is no sign-in yet. See the [roadmap](roadmap.md).
- **The API is one function from request to response** (`createApp`). Tests call it without a network.
