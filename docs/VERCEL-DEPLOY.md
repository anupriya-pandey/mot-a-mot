# Deploy Followup to Vercel

## Option A — GitHub integration (preferred)

1. Import `anupriya-pandey/mot-a-mot` (or this fork) in the [Vercel dashboard](https://vercel.com/new).
2. Framework preset: **Next.js** (auto-detected). Root directory: `.`
3. No environment variables required for the fixture MVP.
4. Deploy the branch `cursor/relationship-intelligence-mvp-1e6a` or `main` after merge.

## Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel link
vercel --prod
```

Requires a Vercel account token (`VERCEL_TOKEN`) if running non-interactively:

```bash
vercel --prod --token "$VERCEL_TOKEN"
```

## Notes

- `vercel.json` sets the Next.js framework and build command.
- This MVP is static-logic + fixtures; no AI API keys are needed to run.
