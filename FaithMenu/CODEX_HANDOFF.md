# CODEX_HANDOFF.md

## Goal

Finish and prepare the **Faith Points Twitch Extension** for deployment and integration with:
- Twitch Extension Manager
- Supabase
- MixItUp webhook redemptions
- optional Antigravity IDE follow-on work

This repo already builds successfully as a static Next.js export for Twitch panel/config surfaces.

## Current status

Completed:
- Next.js + React + Tailwind static extension scaffold
- `/panel` viewer surface
- `/config` broadcaster/config surface
- Supabase SQL migration
- Supabase Edge Functions scaffold:
  - `mixitup-redeem`
  - `get-mod-queue`
  - `moderate-prayer`
  - `update-settings`
- TypeScript check passes
- Vitest passes
- `npm run build` passes
- exported HTML exists in `out/`
- Twitch helper script is post-processed into exported HTML and verified as the **first script tag**

Important:
- Twitch requires static uploaded assets for the extension frontend.
- The repo uses `next build` with `output: "export"` and then post-processes HTML.
- Do not revert the helper-script injection flow unless you preserve Twitch compatibility.

## Known working commands

```bash
npm install
npm test
npm run build
npm start
```

## Local serve behavior

`npm start` serves the built `out/` folder with a lightweight local Node server.

## Twitch paths

Use these in Twitch Extension Manager:
- Panel Viewer Path: `panel/index.html`
- Config Path: `config/index.html`
- Live Config Path: `config/index.html`

## Required secrets / env

Create `.env.local` for frontend dev with:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_DEFAULT_CHANNEL_ID=
```

Set Supabase Edge Function secrets:

```bash
supabase secrets set \
  SUPABASE_URL=... \
  SUPABASE_SERVICE_ROLE_KEY=... \
  TWITCH_EXTENSION_SECRET=... \
  MIXITUP_SHARED_SECRET=...
```

## What still needs to be wired by the user

1. Real Supabase project values
2. Twitch Extension client/secret setup in Twitch dev console
3. Numeric Twitch channel ID
4. Real MixItUp webhook payload mapping
5. Final moderation defaults:
   - threshold
   - auto-approve categories
   - blocked terms
   - confession moderation policy

## High-priority tasks for Codex

### Task 1: environment wiring
- Add a `.env.local.example` or update `.env.example` with all required values
- Add clearer runtime validation / friendly errors for missing env
- Document exact Supabase + Twitch setup steps in README

### Task 2: Supabase hardening
- Review SQL migration and RLS
- Add policies/comments as needed
- Add indexes for likely query paths
- Confirm `increment_faith_meter` behavior at threshold edges

### Task 3: MixItUp integration polish
- Accept the user's real MixItUp payload shape
- Add mapping layer from webhook payload to internal schema
- Improve duplicate detection, per-user rate limits, and blocked-term hold behavior
- Return cleaner webhook responses for automation chains

### Task 4: mod/config UX polish
- Add explicit loading/error/success toasts or inline alerts
- Improve empty states
- Add broadcaster settings for:
  - duplicate window
  - blocked terms
  - approval toggle by category
- Persist and display those settings cleanly

### Task 5: deployment readiness
- Add a release checklist
- Confirm built `out/` zip is upload-ready for Twitch Hosted Test
- Optionally add a script to zip only the `out/` folder for Twitch upload

## Guardrails

- Keep the frontend Twitch-compatible and static-exportable
- Do not move backend secrets into browser code
- Keep service role usage server-only
- Preserve the helper script injection/verification build step
- Prefer small, high-confidence changes
- Do not refactor unrelated files

## Suggested Codex prompt

```txt
You are taking over a Twitch Extension repo called Faith Points.

Goal:
Finish deployment readiness and environment wiring without breaking the working static Twitch export flow.

Hard constraints:
- Frontend must remain static-exportable for Twitch upload.
- Preserve the post-build Twitch helper injection and verification.
- Never expose service role secrets in client code.
- Make small, reviewable changes only.
- Keep TypeScript strict and readable.

First do:
1. Inspect the repo and summarize current architecture.
2. Verify `npm test` and `npm run build`.
3. Audit env requirements and README gaps.
4. Propose the smallest set of changes needed to make this deploy-ready.
5. Then implement them.

After changes:
- run tests
- run build
- summarize exactly what changed
- list anything still requiring user secrets or dashboard setup
```

## Suggested Antigravity handoff framing

```txt
This repo is already build-verified locally.
Primary constraint: Twitch extension frontend must remain static-uploadable.
Do not convert this into a normal server-rendered Next.js app.
Treat Supabase Edge Functions as the backend/EBS layer.
Focus on deployment readiness, secret wiring, and webhook payload adaptation.
```
