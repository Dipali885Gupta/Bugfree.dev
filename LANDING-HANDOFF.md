# Labs landing page: handoff

Branch: `feature/landing-labs`. Not merged, not live in production. Review it first.

## What changed

- New home page. `/` is rewritten to `app/labs/route.ts`, which builds the page from `lib/landing/` (`body.html`, `landing.css`, `client.js`, `data.ts`) and `content/landing.json`.
- What it sells: mobile apps, software products, maintenance, and the AI systems a business needs.
- Project screens slider, stacked scrolling sections, projects placed higher, motion with `public/vendor/motion.js`.
- "Book a free call" buttons open the calendar in a new tab. The booking form is gone; the pre-audit form stays.
- Design fixes: founder section slashes, left pricing card, stray lines and overlaps on phone, glows and gradient text removed.
- Old home page and its components deleted (16 files).

## Design rules we agreed

- Light theme, teal `#00c2b3`, navy `#0d2446`, Cabinet Grotesk and Satoshi, 24.8 degree slash.
- No gradients, glass, glows, black borders, icon tiles or rows of identical cards.
- Motion should be soft and purposeful.
- Design changes go through the software factory design step (private `software-factory` repository): references, three directions, pick one, build, strict critic.

## Admin dashboard

| Admin | Home page |
| --- | --- |
| Settings | Booking link |
| FAQ (under Contact), once it has active entries | Replaces the whole FAQ |
| Product preview cards with an image | "Screens we ship" slider |
| Projects, "Home page" box (run `supabase/add-project-home.sql` once) | Its panel in "What we built" and its story |
| Testimonials whose company equals a project title | The quote on that panel |

Headline, prices, founder section and teams still come from `content/landing.json`.

## Do this before merging

1. Merge `main` into this branch. It conflicts on one file: `components/contact.tsx` was deleted here and edited in `main`. Keep it deleted:

   ```bash
   git merge origin/main
   git rm components/contact.tsx
   git commit --no-edit
   ```

2. Decide on WhatsApp. `main` now opens WhatsApp when the contact form is sent. The new pre-audit form only sends email. To keep that behaviour, call `openWhatsAppNotify` logic from `lib/landing/client.js` (the form is `form('pre', ...)`; open the window before the first `await`).

## How we go forward

1. Run the branch (`npm install`, `npm run dev`) with your own `.env`, and review on desktop and phone.
2. Add admin data: run `supabase/add-project-home.sql`, testimonials matched by company name, FAQ entries.
3. Move headline, prices and founder section into admin if you want to edit them there.
4. Run one full design factory round on the page.
5. Merge to `main` when you are happy. That deploys production.

## Open items

- The calendar link is a 15 minute slot; the page says 20 to 30 minutes.
- The hero "You OK it" pill may cover text. Seen in a capture, not confirmed.
- Screen slider cards sit at slightly different heights on phone.
- Project detail pages still have placeholders for problem, result, quote and recording.
- `tsc` and `next build` pass on this branch before merging `main`. The merged result has not been built.
- Admin project panels, quotes and FAQ replacement have not been tried with real entries.
- The design critic failed the page before the fixes and has not been run again.
