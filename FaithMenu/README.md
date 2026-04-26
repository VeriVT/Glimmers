# Faith Points Twitch Extension

Static Twitch extension starter for a Prayer Wall + Faith Meter + Mod Queue flow.

## Architecture at a glance

- Next.js app-router frontend exported as static files (`output: "export"`).
- Twitch helper script injected post-build and verified as the first script tag.
- Supabase Postgres + Realtime for data/state.
- Supabase Edge Functions for privileged moderation/settings/webhook handling.
- MixItUp webhook endpoint for faith/prayer redemptions.

This project is intentionally Twitch-hosted-static compatible. Do not convert it to a server-rendered Next.js deployment.

## Included surfaces

- `app/panel`: viewer panel surface.
- `app/config`: broadcaster config/live-config surface.
- `supabase/functions/mixitup-redeem`: MixItUp ingestion, dedupe, holds, and meter updates.
- `supabase/functions/get-mod-queue`: broadcaster moderation queue/settings read.
- `supabase/functions/moderate-prayer`: approve/reject/anoint action endpoint.
- `supabase/functions/update-settings`: channel settings update endpoint.

## Twitch Extension Manager paths

- Panel Viewer Path: `panel/index.html`
- Config Path: `config/index.html`
- Live Config Path: `config/index.html`

## Environment setup

### Frontend (`.env.local`)

Copy `.env.local.example` to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_DEFAULT_CHANNEL_ID=12345678
```

Notes:
- `NEXT_PUBLIC_DEFAULT_CHANNEL_ID` should be your numeric Twitch broadcaster ID as a string.
- Keep service-role credentials out of browser env files.

### Edge Function secrets (Supabase)

```bash
supabase secrets set \
  SUPABASE_URL=... \
  SUPABASE_SERVICE_ROLE_KEY=... \
  TWITCH_EXTENSION_SECRET=... \
  MIXITUP_SHARED_SECRET=...
```

`TWITCH_EXTENSION_SECRET` must be the extension secret used to verify Twitch JWT bearer tokens in config actions.

## Setup flow

1. Install deps:
```bash
npm install
```
2. Apply DB migrations (recommended):
```bash
supabase db push
```
3. Deploy edge functions:
```bash
supabase functions deploy mixitup-redeem
supabase functions deploy get-mod-queue
supabase functions deploy moderate-prayer
supabase functions deploy update-settings
```
4. Enable Realtime Postgres Changes for:
- `prayers`
- `faith_meter`
5. Run local dev:
```bash
npm run dev
```

## Twitch developer console checklist

1. Create or open your extension in the Twitch Developer Console.
2. Set extension type to include Panel.
3. Configure:
- Panel Viewer Path: `panel/index.html`
- Config Path: `config/index.html`
- Live Config Path: `config/index.html`
4. Add your local/hosted test URLs for version testing as needed.
5. Generate or copy the extension secret and set it as `TWITCH_EXTENSION_SECRET` in Supabase secrets.
6. Build and upload static assets for Hosted Test.

## MixItUp webhook integration

Endpoint:

```txt
POST {SUPABASE_URL}/functions/v1/mixitup-redeem
```

Required headers:

```txt
Content-Type: application/json
x-mixitup-secret: <your shared secret>
```

The webhook mapper accepts canonical fields and common alternates (`eventId`/`event_id`, `channelId`/`channel_id`, `displayName`/`username`, `amount`/`points`/`cost`, etc.) and normalizes to an internal schema.

Canonical prayer example:

```json
{
  "eventId": "e4bff8cf-1cb0-4c5d-9a75-c1d1ef7e5e12",
  "channelId": "12345678",
  "displayName": "CathedralGoblin",
  "userId": "viewer-42",
  "redemptionType": "prayer",
  "category": "gratitude",
  "message": "bless this scuffed framerate",
  "amount": 75
}
```

## Build, verify, and package

- Test:
```bash
npm test
```
- Build static extension assets and verify helper script ordering:
```bash
npm run build
```
- Package `out/` into a Twitch upload zip at `dist/faith-points-extension.zip`:
```bash
npm run package:twitch
```

## Release checklist

1. Confirm `.env.local` contains correct public values.
2. Confirm Supabase secrets are set in the deployed project.
3. Run `npm test`.
4. Run `npm run build` and verify no helper-script ordering errors.
5. Run `npm run package:twitch`.
6. Upload `dist/faith-points-extension.zip` to Twitch Hosted Test.
7. Verify panel and config surfaces load in Twitch with real JWT auth.
8. Trigger a MixItUp test redemption and confirm:
- Deduplication works on repeated event IDs.
- Blocked terms and duplicate-window holds route to moderation queue.
- Faith meter updates and milestone behavior are correct.

## Safety notes

- Service-role key usage remains server-only inside Supabase Edge Functions.
- Config moderation/settings endpoints require broadcaster JWT role.
- Panel gracefully runs in demo mode outside Twitch; config is read-only outside Twitch auth context.
