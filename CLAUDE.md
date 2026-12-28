# Working in this repository

- Code, commits and PRs in English. User-facing copy in Korean, 해요체, only in `src/locales/ko.json`.
- Before pushing: `npm run check`. If `supabase/` changed: `npm run test:db`.
- Branch from `main` as `feat/...` or `fix/...`; one PR per topic. Never push to `main`.

## Design
- Use token utilities (`bg-point`, `text-ink-muted`, `rounded-12`). No raw colours, no Tailwind default palette. Change values in `src/styles/tokens.css` only.
- Team colour comes from `data-team`. Never branch on a team in a component.
- Touch targets are at least 44px. Text is at least 14px. Respect `prefers-reduced-motion`.
- Behaviour-heavy parts (sheet, dialog, toast) will use shadcn, restyled with our tokens.
- The Figma Make prototype is a visual reference. Do not copy its code; its state and links are fake.

- Text on the share card is drawn on a canvas (`src/features/share/drawCard.ts`); preview and saved file use the same code.

## Data
- Stadium facts live in `content/facts.json` with a source and a check date. Never invent one, and never copy the prototype's sample data. Unknown means absent, and the screen shows nothing for it.
- A score typed by the user beats a collected one. Unfinished games are never guessed.
- Plans and records save on the device first, then sync. Newest edit wins per cell. Deletes are marks (`deleted_at`).
- Every new table needs row level security and a case in `supabase/tests/access.test.sql`.
- Merged migrations are never edited; add a new one.
- No secrets in the repository. The Supabase service key is for server functions only.
