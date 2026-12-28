# ClarityAI

https://clarityai-meetings.vercel.app/
ClarityAI helps business analysts get from a meeting to a plan. Add a transcript, check what was found, and drag the work into releases. Before you drop a card, you see what the move does to cost, time and rules.

![Overview of a project, with the next step, the state of the release and a diagram of where every finding went](docs/images/overview.png)

| Light | Dark |
| --- | --- |
| ![Home page in light mode](docs/images/home.png) | ![Overview in dark mode](docs/images/overview-dark.png) |

## Try it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run build
npm start
```

Open http://localhost:8787. Three sample projects are ready: a clinic, a bank and a store chain. To try your own transcript, follow [the test project](examples/README.md).

## Where everything is

```text
clarityai/
├── frontend/    The website: React and TypeScript
├── backend/     The server: AI findings and questions, and it hosts the built site
├── shared/      Code used by both: the planning engine, transcript reader, search and samples
├── examples/    A test project with an answer sheet
└── docs/        How it works and why
```

| I want to | Start here |
| --- | --- |
| Understand how the parts fit together | [docs/architecture.md](docs/architecture.md) |
| Change a page | [frontend/README.md](frontend/README.md) |
| Change the API or the AI prompts | [backend/README.md](backend/README.md) |
| See how cost and time are worked out | [docs/planning.md](docs/planning.md) |
| Know how accurate it is | [docs/accuracy.md](docs/accuracy.md) |
| See what is missing and what comes next | [docs/roadmap.md](docs/roadmap.md) |

## What it does

- **Overview** names the most useful next step and shows where every finding ended up.
- **Meetings** explains industry terms and office phrases, and shows who spoke and what changed.
- **Review** shows the words behind each finding. Nothing enters the plan until a person accepts it.
- **Plan** has a drag-and-drop board, a team timeline and a flowchart with a "what if it takes longer" slider.
- **Suggest a plan** judges what matters most and finds a release that fits the limits. Every change has a reason and a tick box.
- **Companion** answers questions on every page from the meetings, the plan and the help, and shows the source each time. It cannot change anything.
- **To do** lists promises, open questions and risks, each linked to where it was said.
- **Share and save** makes a status update, an agenda, follow-ups, a requirements document, a table and a backup file.
- **Search** opens with Ctrl K, or Command K on a Mac. A transcript can be dropped anywhere on the page.

![The board while a card is being dragged. A message says that the move costs $51k more and takes 3 weeks longer](docs/images/drag.png)

![The companion beside the plan, with an answer from the plan](docs/images/companion.png)

## Turn on AI

The app works without AI. It then finds items from signal phrases such as "we need", and misses a lot of what people say indirectly.

To use AI, copy `backend/.env.example` to `backend/.env`, add one key and restart. Transcripts you choose to read with AI are sent to that service. In one run on two test meetings, Gemini found 17 of 22 expected items, against 9 without AI. [docs/accuracy.md](docs/accuracy.md) explains how to measure it.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Site and server with live reload, at http://localhost:5173 |
| `npm run build` | Build the site |
| `npm start` | Run the server and the built site |
| `npm test` | Run all tests |
| `npm run typecheck` | Check the types |
| `npm run evaluate` | Score the findings against the answer key. Add `-- --ai` to score the AI |
| `npm run notices` | Update the open-source notices after changing packages |
| `npm run build:vercel` | Build the site and the API for Vercel |
| `npm run build:single` | Pack the site into one HTML file that opens without a server |

## Put it online

The repository is ready for Vercel. `vercel.json` has the settings, so no setup is needed beyond importing the repository. To turn on AI, add `GEMINI_API_KEY` (or `GROQ_API_KEY`) to the environment variables of the Vercel project and deploy again.

## Contact

Designed by Dhanush Munagala: [email](mailto:dhanushmunagala1612@gmail.com), [website](https://munagaladhanush.github.io/), [LinkedIn](https://www.linkedin.com/in/dhanushmunagala/), [GitHub](https://github.com/munagaladhanush). Report security problems as described in [SECURITY.md](SECURITY.md).

## License

Copyright © 2026 Dhanush Munagala. All rights reserved. You may read the code and run it on your own computer to evaluate it. See [LICENSE](LICENSE).

Open-source parts keep their own licenses, listed in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt) and [docs/credits.md](docs/credits.md). All companies, people and meetings in the samples are fictional.
