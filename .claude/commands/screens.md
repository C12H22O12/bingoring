---
description: Look at the changed screens the way a phone shows them
argument-hint: [screen…] (default: every screen the branch changed)
---

Check these screens in a browser: $ARGUMENTS

1. `npm run build && npm run preview`. The built app, not the dev server: the offline part only runs there.
2. Sizes 390×844 and 360×640. Widest text first: 롯데, 삼성, and the longest stadium name.
3. Teams: at least one light and one dark team colour, plus no team chosen.
4. States: empty, filled, no fact available, cancelled game, reload, offline.
5. Console: no errors. Nothing scrolls sideways. Touch targets at least 44px, text at least 14px.
6. Compare with the Figma screen. List differences as "state, place, difference"; do not settle them yourself.

Report what was looked at and what was not. What only a phone can show goes to `docs/device-checklist.md`.
