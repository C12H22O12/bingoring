# Bingoring

An app for planning KBO away-game trips. Web first; packaged for iOS and Android with Capacitor later.

## Run

Needs Node 24.24.0 or newer (`nvm install` reads `.nvmrc`). An older one stops `npm install`.

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # types, lint, project rules, tests, build (same as CI)
npm run test:db    # migrations and access rules; needs a local Postgres (PGHOST, PGUSER, ...)
```

## Layout

| Path | What it holds |
|---|---|
| `src/app` | Router, shell, content loading |
| `src/features` | One folder per area: onboarding, home, stadium, plan, record, share, settings |
| `src/components` | Shared UI |
| `src/domain` | Rules without UI: plans, results, win rate, bingo lines, content schemas |
| `src/platform` | Device features that differ between web and app: storage, photos, sharing, offline |
| `src/styles` | `tokens.css` (values), `teams.css` (team roles), `index.css` (Tailwind mapping) |
| `src/locales` | User-facing copy |
| `content` | Stadiums, facts, missions and the schedule. Checked by a test |
| `supabase` | Database migrations and access tests |
| `docs` | How we work, decisions, phone checklist |
| `scripts/rules.ts` | Project rules checked by `npm run rules` |

## How it works today

Everything is stored on the device (IndexedDB): plans, checks, photos and scores. There is no login or server yet; the tables in `supabase/` are for that stage. A plan becomes a record the day after the game, or when the user closes it on the day.

`content/games.json` is empty until KBO announces the 2027 schedule. Until then people pick a date and type the match in.

## Deploy

Cloudflare Workers static assets (`wrangler.jsonc`). Connect this repository in the Cloudflare dashboard with build command `npm run build` and deploy command `npx wrangler deploy`.

## Decision still open

- **Game data source.** `games` works with any provider. Permission from KBO is unanswered; API-Sports is untested.
