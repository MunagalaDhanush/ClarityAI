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
| `search.ts` | Keyword search, merged rankings and the quote check |
| `phrases.ts` | Office phrases and their meanings |
| `samples/` | One file for each fictional company |

**frontend** holds the project data. It is saved in the visitor's browser and there is no database. Every change goes through `useWork`, and every number on screen is worked out again from that data.

**backend** has three routes and keeps nothing.

| Route | Job |
| --- | --- |
| `GET /api/health` | Says whether AI is set up |
| `POST /api/findings` | Reads one meeting with a language model |
| `POST /api/ask` | Answers a question from the project's meetings (retrieval-augmented generation) |

## How AI answers stay tied to the meetings

1. The model must give a line number and a quote for every item.
2. Ordinary code looks for that quote in that line (`isQuoted` in `search.ts`).
3. An item without a real quote is removed.
4. A person reviews what is left.

This stops invented quotes. It does not prove that the model understood the quote, which is why step 4 exists.

## Choices worth knowing

- **Planning uses no AI.** The same plan always gives the same numbers, and every number can be explained.
- **Two ways to run the API.** `server.ts` runs it on your computer and answers that computer only. `vercel.ts` runs it online, where it accepts AI requests from the site itself only and limits each visitor. There is no sign-in yet. See the [roadmap](roadmap.md).
- **The API is one function from request to response** (`createApp`). Tests call it without a network.
