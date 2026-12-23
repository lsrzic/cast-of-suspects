# WHODUNNIT? The Great Kiwi Murder Mystery

Personalised murder mystery party kits. Customers pick a story, describe their guests, pay, and get a printable kit written around their real guests within minutes.

## How it works

1. **Order form** (`/stories/[id]/create`): guests (names, photos, job, hobby, habit, in-joke, who can't be the killer), customisation (venue, victim, pet, dinner, dress code, tone, chosen killer) and party details.
2. **Payment**: Stripe Checkout in NZ dollars (`src/lib/payments.ts`). Stripe calls `/api/stripe/webhook` when paid.
3. **Casting** (`src/lib/casting.ts`): assigns every guest a role, respecting the chosen killer, protected guests, teens and real couples.
4. **Writing** (`src/lib/writer.ts`): Claude writes the shared scenes and newspaper, then each guest's character, on top of a fixed story engine. Evidence text is filled from the engine, never written by AI, so the clue trail can't break.
5. **Checking** (`src/lib/pipeline.ts`): code checks (every guest present, unique names, secrets kept, no broken names) then an AI review against the story rules. Failing parts are rewritten once; a second failure goes to a person (`needs_review` + admin email).
6. **PDFs** (`src/lib/pdf/`): host guide, invitations, character booklets, evidence pack with vote envelopes, accusation slips and name tags, newspaper, and a zip of each guest's own files.
7. **Delivery**: email with a private download link (`/kit/[orderId]?t=...`).
8. **Cron** (`/api/cron/process`, daily at 6 am NZ time so it also works on the free Hobby plan; on Pro you can change `vercel.json` to `*/10 * * * *` for faster retries): retries unfinished kits, sends the day-before reminder and the day-after review request, and deletes photos and guest details 30 days after the party.

Stories live in `engines/*.json`. Each is a fixed plot with six core roles, up to fourteen optional roles, evidence per round, two group votes, and a solution. `npm run check:engines` proves each story has exactly one possible killer at every guest count from 6 to 20.

## Commands

```bash
npm install
npm run dev                # http://localhost:3000
npm run check:engines      # logic check on every story
npm run test:order -- death-at-pukeko-bay 8   # build a full kit without payment
npm run test:order -- death-at-pukeko-bay 8 "Mum's 60th at the Raglan surf club"   # same, in your own setting
npm run build
```

With no keys set, the app runs in development mode: no payment step, a stand-in writer instead of Claude, orders and files in `.data/`, and emails saved to `.data/outbox/`.

## Setting up for real

See `.env.example` for every setting. In short:

1. **Supabase**: create a project, run `supabase/schema.sql` in the SQL editor, copy the URL and service role key.
2. **Anthropic**: create an API key and set a monthly spend limit.
3. **Stripe**: add test keys, then create a webhook to `https://YOUR-SITE/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded`. Copy its signing secret.
4. **Resend**: verify your domain and create an API key.
5. **Vercel**: import the GitHub repository, add the environment variables, deploy. The cron in `vercel.json` runs automatically on the Pro plan.
6. Place a real test order with a Stripe test card (4242 4242 4242 4242), check the kit, then switch Stripe to live keys.

Admin page: `/admin?key=ADMIN_KEY` lists orders and lets you rebuild a kit, resend the email or mark a refund.

## Adding a story

Copy an engine in `engines/`, change the plot, add it to `src/lib/engines.ts`, and run `npm run check:engines`. Play-test it with real people before selling it.

Fonts are PT Sans, PT Serif and Abril Fatface (SIL Open Font License).
