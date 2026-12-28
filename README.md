# Bingoring

An app for planning KBO away-game trips. Web first; packaged for iOS and Android with Capacitor later.

## Run

Needs Node 24 (`.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # types, lint, tests, build (same as CI)
npm run test:db    # migrations and access rules; needs a local Postgres (PGHOST, PGUSER, ...)
```

## Layout

| Path | What it holds |
|---|---|
| `src/app` | Router, shell, content loading |
| `src/features` | One folder per area: home, stadium, plan, record, settings |
| `src/components` | Shared UI |
| `src/domain` | Rules without UI: results, win rate, bingo lines, stadium schema |
| `src/platform` | Device features that differ between web and app |
| `src/styles` | `tokens.css` (values), `teams.css` (team roles), `index.css` (Tailwind mapping) |
| `src/locales` | User-facing copy |
| `content` | Stadium data. Checked by a test |
| `supabase` | Database migrations and access tests |

## Deploy

Cloudflare Workers static assets (`wrangler.jsonc`). Connect this repository in the Cloudflare dashboard with build command `npm run build` and deploy command `npx wrangler deploy`.

## Decisions still open

- **Game data source.** `games` works with any provider. Permission from KBO is unanswered; API-Sports is untested.
- **Name of the 2027 Jamsil ballpark.** `content/stadiums.json` uses the venue name until the official one is confirmed.
- **Draws in the win rate.** Left out: wins / (wins + losses), as in the 2026-10 screen spec. Spec Patch v2.2 divides by all decided games.
