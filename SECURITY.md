# Security

Found a security problem? Email dhanushmunagala1612@gmail.com and leave the details out of public issues. Please include the steps to see the problem.

- On your own computer, the server answers that computer only.
- On Vercel, AI requests must come from the site itself, and each visitor gets 10 in 10 minutes. There is no sign-in. Set a spending limit at the AI service as well, because that is the real stop.
- AI keys belong in `backend/.env`, which git ignores, or in the environment variables of the Vercel project. They are never sent to the browser.
- An AI answer is shown only if its quote is really in the transcript, and text from the AI is never run as code or HTML.
