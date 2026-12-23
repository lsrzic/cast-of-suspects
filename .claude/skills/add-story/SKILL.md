---
name: add-story
description: Add a new murder mystery story engine or change an existing one in engines/. Use when creating, editing or rebalancing a story's plot, roles, evidence or solution.
---

# Add or change a story

1. Copy the closest engine in `engines/` to `engines/<story-id>.json` (kebab-case id that matches the `id` field).
2. Change the plot, keeping the shape: six core roles, up to fourteen optional roles, evidence per round, two group votes and a solution. Evidence and solution text live here, not in the writer prompts.
3. Register it in `src/lib/engines.ts`: import the JSON and add it to `ENGINES` (order sets the homepage order).
4. Add the hero image at `public/images/stories/<story-id>.jpg` and add an entry for the story in `src/lib/story-art.ts` (it is a hand-written list).
5. Run `npm run check:engines`. Every story must print one solution for 6 to 20 guests. Fix any reported role or clue gaps before going on.
6. Run `npm test` and `npm run typecheck`.
7. Build a sample kit with the `test-kit` skill at a small and a large guest count (for example 6 and 20) and read the PDFs for broken names or clues.
8. Remind the person to play-test it with real people before it goes on sale.
