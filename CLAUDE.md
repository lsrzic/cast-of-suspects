# Cast of Suspects (WHODUNNIT?)

Personalised murder mystery party kits for New Zealand customers. See `README.md` for the full order pipeline and setup.

@AGENTS.md

## Commands

- `npm run dev`: local site on http://localhost:3000. With no keys set it skips payment, uses a stand-in writer, and saves orders, files and emails under `.data/`.
- `npm run typecheck`, `npm run lint`, `npm test`: run before opening a PR.
- `npm run check:engines`: run after any change to `engines/*.json`, `src/lib/engine-check.ts` or `src/lib/casting.ts`.

## Rules that matter here

- Evidence text comes from the story engine, never from Claude. Don't move clue or solution text into prompts in `src/lib/writer.ts`; that is what keeps every kit solvable.
- Every story must have exactly one possible killer at every guest count from 6 to 20. `check:engines` proves this.
- Copy is for Kiwi hosts: NZ English spelling (personalise, colour) and prices in NZ dollars from `src/lib/site.ts`.
- Guest photos and details are personal data. Don't log them, and keep the 30-day deletion in `/api/cron/process` working.
- Never commit `.env*` files (only `.env.example`).

## Workflows

- Adding or changing a story: use the `add-story` skill.
- Building a full kit end to end without paying: use the `test-kit` skill.
