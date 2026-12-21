---
name: test-kit
description: Build a complete party kit end to end without payment, to check the order pipeline, writer, checks or PDFs after a change.
---

# Build a test kit

1. Run `npm run test:order -- <story-id> <guest-count>`, for example `npm run test:order -- death-at-pukeko-bay 8`. Add a quoted third argument to test "Your own setting", such as `"Mum's 60th at the Raglan surf club"`.
2. With no `ANTHROPIC_API_KEY` (or with `WRITER=mock`) it uses the stand-in writer, which is free and fast. Only use the real writer when the change is to prompts in `src/lib/writer.ts`, and tell the person it costs API credit.
3. Output goes to `.data/` (orders, PDFs and the zip of guest files) and emails to `.data/outbox/`. Supabase is used instead if it is configured, so check `.env.local` first and don't run it against production data.
4. Check the script exits cleanly and the order ends `delivered`, not `needs_review`. If it needs review, read the check failures it prints.
5. Open the PDFs and check every guest appears, names aren't broken, and the evidence pack matches the story.
