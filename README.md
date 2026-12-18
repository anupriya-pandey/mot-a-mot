# Followup — Relationship Intelligence

Web MVP of the MBA networking **Follow-up assistant**: suggest up to three genuine reasons to reconnect (Why + Based on), draft messages around the student’s own view, and never send.

Demo persona: **Alex** (MBA recruiting — utilities / renewables / tech strategy).

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- Fixture-driven suggestion engine (no LLM required for the MVP)
- Deploy target: Vercel

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What’s in the MVP

- Landing page (brand-first)
- Workspace with Alex’s contacts from conversation notes
- ≤3 reconnect reasons with quality gates (drop repeats / thin invents)
- Draft + suggested timing; copy only — “Send it for me” refuses
- Knowledge panel mirroring the three uploaded docs model
- Starter prompts matching the product scenarios

## Deploy

See [docs/VERCEL-DEPLOY.md](docs/VERCEL-DEPLOY.md).
