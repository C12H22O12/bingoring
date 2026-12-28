# How we work

hj decides and merges. Claude plans, builds, checks and reports. This file is the only place these rules live; other files point here.

## One piece of work

1. **Issue.** One issue is one pull request. "Done when" is written before the work starts.
2. **Plan.** Claude lists the files to change, the tests, and anything unclear. It then waits for hj's yes, every time and whatever the risk. No file changes before that. If the plan has to change later, it asks again.
3. **Build.** Rules in `src/domain` and `supabase` get a failing test first.
4. **Check.** `npm run check`, then `/screens` if a screen changed, then the `change-review` agent.
5. **Evidence.** Go through "Done when" one line at a time. Tick what was confirmed and leave one comment with how each line was confirmed. What can only be seen after the push (CI) is ticked after the push.
6. **Pull request** to `main`, always. Never onto another branch: a merge there does not reach `main`.
7. **hj merges.** Claude then checks that `main` really holds the change and closes the issue with what is still open.

Small fixes hj asks for directly can skip the issue, and the PR says so. They still get a plan and a yes; one or two lines are enough.

## Stop and ask

Do not pick one and carry on when:

- the PRD, the Figma design and the code disagree
- a stadium fact has no source, or two sources differ
- a feature, screen or wording is needed that nobody asked for
- a new package, outside service, cost or permission is needed
- the same check fails twice and the cause is unknown

Bring the options and a recommendation. Label the issue `needs:decision`.

## Names

- Branch: `type/issue-verb-object`, such as `fix/12-keep-photo-order`. Without an issue, leave out the number.
- Commit, issue and PR titles: `type: what it does`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
- Requirement ids (`FR-…`, `M7`) stay out of titles. Put them under "Source" with the document they come from, because they look like issue numbers.
- English in the repository, Korean when talking with hj.

## Labels

One type and one risk on every issue.

| Label | Meaning |
|---|---|
| `risk:high` | Accounts, stored plans and photos, migrations, access rules, outside data, anything hard to undo |
| `risk:medium` | Screens, copy, share card, stadium content |
| `risk:low` | Documents, tooling, typos |
| `needs:decision` | Waits for hj |
| `needs:device` | Only a real phone can tell |

## Pull requests

- One topic. Over about 1,000 changed lines without tests, split it. Refactoring goes separately.
- Merge with **Squash and merge**, so one PR is one commit on `main`. Delete the branch afterwards.
- Conflicts: merge `main` into the branch, no rebase. If both sides only added lines, keep both. Otherwise stop and ask.
- One session per branch. Two sessions run together only when their file lists do not overlap.

## Reporting to hj

Short, in Korean, in this order: what now works, what was checked and the result, what was not checked, what hj has to decide or do. "Done" comes with evidence. Something only a phone can show is never reported as confirmed.

## This repository is public

Issues, comments and commits too. No keys, no personal data, no names or terms from other people's work.

## What enforces what

| Rule | Where |
|---|---|
| No commit on `main`, checks pass before a commit | `.githooks/pre-commit` |
| No push to `main` | `.githooks/pre-push` |
| Claude does not skip hooks, force push or merge | `.claude/hooks/guard.mjs`, `.claude/settings.json` |
| Checks pass before Claude stops with uncommitted work | `.claude/hooks/stop.mjs` |
| Copy, colours, team branches, outside addresses, secrets, table access, merged migrations | `npm run rules` (`scripts/rules.ts`) |
| Types, lint, rules, tests and build on every PR | `npm run check` in CI |

The hooks in `.githooks` turn on with `npm install`. They catch slips, not intent; a branch rule on GitHub is what truly closes `main`.
