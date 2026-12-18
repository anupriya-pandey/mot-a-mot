# Thread — Relationship Intelligence

Warm follow-ups for MBA networking and recruiting relationships.

Capture notes (type, scan, or voice), get up to three genuine reasons to reconnect, and draft messages **you** send. Thread never auto-sends.

## Stack

- Next.js 15 (App Router, static export) + TypeScript + Tailwind CSS v4
- Client-side OCR via `tesseract.js`; voice via Web Speech API
- Fixture-driven suggestion engine (no LLM required for MVP)
- Deploy target: Vercel

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What’s in the MVP

- Brand landing for **Thread**
- **Your workspace** with Notes → Follow-ups → Profile
- Note intake: type, scan/photo OCR, voice transcript
- Warm reconnect reasons (Why + Based on) grounded in your notes
- Drafts + “I have not read it” paths (10-min insight or hectic deferral)
- Profile with your background and preferences

## Deploy

See [docs/VERCEL-DEPLOY.md](docs/VERCEL-DEPLOY.md).
