# CV Signal - AI CV Fit Analyzer

Single-page SaaS-style web app that lets users:

- Upload a PDF CV
- Enter the job they are applying for
- Get an AI fit evaluation (good fit / partial fit / not fit) with score, strengths, gaps, and recommendations

## Run locally

```bash
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000`.

## Environment variables

- `OPENAI_API_KEY` (required): your OpenAI API key
- `OPENAI_MODEL` (optional, default: `gpt-4.1-mini`)
- `PORT` (optional, default: `3000`)

## Scripts

- `npm run lint` checks JavaScript syntax
- `npm test` runs unit tests
- `npm run build` validates the build step for this runtime
