# Backend

A small Node server without a framework.

```text
src/
├── server.ts            Starts the server and hosts the built site
├── app.ts               Routes, checks on what is sent, error messages
└── services/
    ├── models.ts        Picks the AI service from the environment
    ├── findings.ts      Reads a meeting. The prompt is here
    ├── assist.ts        The companion: finds sources, asks the model, checks the answer. The prompt is here
    ├── passages.ts      Picks the lines from the meetings that fit a question
    ├── prioritize.ts    Judges how important work is. The prompt is here
    └── limit.ts         Limits requests for each visitor
scripts/evaluate.ts      Scores findings against the answer key
tests/                   Uses stand-in models, so no key is needed
```

## Set up AI

Copy `.env.example` to `.env` and fill in one key:

- **Google Gemini:** create a key at https://aistudio.google.com/apikey. It also gives search by meaning. On the free plan, Google may use and read what is sent, so the app shows a warning and turns AI off for visitors in the EEA, Switzerland and the UK. With a paid plan, set `GEMINI_PAID=true`.
- **Groq:** create a key at https://console.groq.com/keys. Groq has no embedding models, so questions use the keyword search only.
- **Vercel AI Gateway:** also gives search by meaning. It asks for a payment card on the account.

`.env` is ignored by git. Never commit a key.
