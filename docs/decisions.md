# Decisions

What hj decided, newest first. The date is the day it was written here. Add a line in the PR that carries the decision out. Reversing one adds a new line; the old one stays.

| Date | Decision | Why, or where it shows |
|---|---|---|
| 2026-12-29 | npm stays; its safety settings are turned on | pnpm and Bun install faster, but only by seconds here. pnpm has the safer defaults: look again once it is clear that Dependabot alerts work with its lock file |
| 2026-12-29 | Every plan waits for hj's yes, whatever the risk | `docs/workflow.md` |
| 2026-12-28 | The repository stays public and uses SHA-256 | Some tools may not support SHA-256 yet |
| 2026-12-28 | Draws count in the win rate: wins / (wins + losses + draws) | `src/domain/results.ts` |
| 2026-12-28 | The Seoul stadium is called 잠실야구장 | `content/stadiums.json` |
| 2026-12-28 | Web first, packaged with Capacitor later | One codebase for web, iOS and Android |
| 2026-12-28 | The Figma Make prototype is frozen as a visual reference | Its code is not copied |
