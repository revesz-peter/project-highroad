# Highroad

Run `pnpm install` and `pnpm dev --hostname 127.0.0.1` from this folder, then open [Highroad](http://127.0.0.1:3000). Guest progress stays on this browser and address. Use **Sign in** to create or open a Neon Auth account. **To use it on a phone**, run `pnpm dev:phone` and open `http://<this computer's Wi-Fi address>:3000` on the same Wi-Fi. A new account can import the current browser’s guest progress or start fresh. The cloud icon opens save status and sign-out. After signing out, guest progress is visible again.

## Using the sky

Swipe to change skill, session, player page, photo or month. See [workflows and gestures](UX.md) and [the look](UI.md).

Choose a constellation to center it. Open its name to resume or select an unlocked star. Each skill has 30 stars and ten tiers. Left and right switch skills on the sky and browse unlocked levels inside a skill. Shift plus left or right changes branches. The arrows beside a level title do the same level navigation. A locked arrow shows what remains. A ready arrow opens confirmation or a MAX test. Enter opens the centered skill from the page background. Escape closes a dialog or returns to the sky. Inside a skill, tap the level or book number to find unlocked stages and review past work. Select a locked row to preview its sessions or reading prompt. This never changes rank.

- **Strength** includes Push, Pull and Legs & core. Tap the program name to choose Kettlebell (default), Dumbbell, Mixed or Monk. Each keeps separate partial checks and shares your rank. Completed workouts keep their logged program.
- **Set logging** is optional. Expand a working exercise to log the actual reps, steps or seconds and an optional weight. Dumbbell pairs use kg per dumbbell. Single weights and vests use the actual load. MAX tests retain their existing combined dumbbell convention. Choose the starting side before the first set, then follow each side or rung. Undo removes the last entry. The final set checks the exercise. You can still check exercises manually or complete a session without entering any numbers.
- **Resume** on the sky reopens the most recent unfinished session, whichever day it was started. The countdown uses a saved deadline. Last time shows the same movement in the same program from the latest finished session.
- **Workout length** appears next to the program name. Tap the minutes to see warm-up, bell practice, working sets including rest, and cool-down. Kettlebell sessions start with a slingshot, halo or figure eight.
- **MAX tests** appear after all three branches at every third Strength level through 30. Save a clean set or an easier practice set. No minimum score applies. Open **MAX records** from the Strength level list to compare like efforts. See [programs and research](STRENGTH.md).
- **Yoga** includes Hatha, Slow Vinyasa and Yin & rest.
- Complete all three branches in any order, over as many days as needed. Repeats count once toward the gate. Choose **Level up** at the top star or after the exercise list to confirm readiness.
- **Books** unlocks three titles at a time. Log an individual reading session or finish a title. Finish the set in any order to open the next three. The last book you logged stays current until you finish it.
- **Any skill, any day.** Nothing is scheduled. The calendar in the top bar and the profile fills each day with the colors of the skills you did. Tap a day for details, or open Suggested week for one balanced rhythm. The bottom gauges count the three stars of the current level, or the three open books.

Select an exercise name to see photos, captions and form cues. Slingshots and halos have a top-down motion guide with pause and reverse controls. The app keeps exercise instructions and image credits local. Where available, use the arrows for more positions. Some examples show a base movement or a harder variation. Read the instructions for the intended setup.

The [training notes](TRAINING.md) cover exercise selection, progression and sources. The book list includes selections from the [National Book Awards](https://www.nationalbook.org/books/on-earth-were-briefly-gorgeous-penguin-press-penguin-random-house/) and the [2025](https://thebookerprizes.com/the-booker-library/prize-years/2025) and [2026 Booker Prizes](https://thebookerprizes.com/the-booker-library/prize-years/2026).

## Development

Edit the plans and reading list in `app/plans.ts`. Calendar, storage migration and progression rules live in `app/planner.ts`. The point at index N in `app/maps.ts` corresponds to level N + 1. Motion animates the camera in `app/sky.tsx` over a procedural star field.

The browser saves guest changes under `highroad.v5`, as a journal of dated sessions. Versions 1–4 are converted: ranks, finished books and completed sessions stay, on the day their sets were logged or else their planned day. Version 4 kept fixed weekdays. Earlier exercise checkmarks are indexed by position, so those from versions 1–3 reset when the exercise lists change. Older storage keys remain untouched.

The backgrounds were adapted from the supplied image references for this personal app. The 69 local visual references in `public/guides` come from Wikimedia Commons and [Free Exercise DB](https://github.com/yuhonas/free-exercise-db#license--attribution). See `app/photos.ts` for the cue mapping and `app/credits.json` for individual Commons credits and licenses. Check rights to the background imagery and exercise database photos before public release. The database maintainer flags uncertainty about the original image rights.

See the [interface audit](UX-AUDIT.md) for design decisions and testing. See the [roadmap](IMPROVEMENTS.md) for planned releases.

Run `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm build` to verify changes.

## Account storage

The existing Next.js app serves its own APIs. The [Neon Auth SDK](https://neon.com/docs/auth/quick-start/nextjs-api-only) supplies the email/password client and same-origin auth handlers. The session determines the owner on every progress request. The [Node Postgres pool](https://neon.com/docs/connect/choose-connection) uses the pooled URL on the server. No database URL, password or cookie secret belongs in a browser bundle.

- The CLI links this checkout through the ignored `.neon` file. `neon deploy` reconciles `neon.ts` with that branch. It does not publish the Next.js app.
- In a new environment supply `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL` and a private random `NEON_AUTH_COOKIE_SECRET` of at least 32 characters. Keep the cookie secret stable within a deployment. Both local env files and the branch link are gitignored.
- Run `node --env-file=.env.local scripts/migrate.mjs` to apply the idempotent account table migration to the linked database. The script uses the direct URL. The production branch already has this migration.
- **Test database.** `pnpm dev:test` runs the app on the separate Neon branch `test`, with its own accounts. Its settings live in the ignored `.env.test.local`. To make that file again, run `neon env pull --branch test --file .env.test.local -s postgres -s auth` and add a random `NEON_AUTH_COOKIE_SECRET`. `pnpm dev` still uses production.
- **Saving.** Guest saves and account saves are separate. A first import copies local training history only on request. Signed-in progress is written to this device first (`highroad.account.<id>`), then sent with the revision it started from. Without a connection it waits, and is sent when the connection returns, the app comes back to the front, or within 30 seconds. If the account changed in the meantime, the person chooses a version. Signing out removes the device's copy.
- **Offline.** `app/sw.js/route.ts` writes the service worker at build time. It keeps the page, its scripts, fonts and all pictures, about 5 MB. API requests always go to the server. It only runs in production builds on https or localhost.
- **Deleting an account** goes through `app/api/account/route.ts`, because Neon Auth has no endpoint for it. It checks the password, then deletes the row in `neon_auth."user"`. Sessions, password and progress go with it.
- **Email confirmation** is supported but off in production. Turn it on with `neon neon-auth config email-password update --branch production --require-email-verification`. Existing accounts that never confirmed are asked for a code the next time they sign in.
- For a hosted frontend, register its origin with `neon neon-auth domain add` and set the server-side environment there.

See [verification output](VERIFICATION.md) for the production build and live checks.
