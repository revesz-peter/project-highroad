# Highroad

Run `pnpm install` and `pnpm dev --hostname 127.0.0.1` from this folder, then open [Highroad](http://127.0.0.1:3000). Guest progress stays on this browser and address. Use **Sign in** to create or open a Neon Auth account. A new account can import the current browser’s guest progress or start fresh. The cloud icon opens save status and sign-out. After signing out, guest progress is visible again.

## Using the sky

Choose a constellation to center it. Open its name to resume or select an unlocked star. Each skill has 18 stars and six tiers. Left and right switch skills or branches. Enter opens the centered skill from the page background. Escape closes a dialog or returns to the sky. Inside a skill, use **Level list** or **Book list** to find unlocked stages and review past work.

- **Strength** includes Push, Pull and Legs & core. Choose Kettlebell (default), Dumbbell, Mixed or Monk. Each keeps separate partial checks and shares your rank. Completed workouts keep their logged program.
- **Workout length** appears beside each upcoming strength session in This Week. Tap the minutes inside the routine to see warm-up, bell practice, working sets including rest, and cool-down. Kettlebell sessions start with a slingshot, halo or figure eight.
- **MAX tests** appear after all three branches at levels 3, 6, 9, 12, 15 and 18. Save a clean set or an easier practice set. No minimum score applies. Open **MAX records** from Strength to compare like efforts. See [programs and research](STRENGTH.md).
- **Yoga** includes Hatha, Slow Vinyasa and Yin & rest.
- Complete all three branches in any order, across as many weeks as needed. Repeats count once toward the gate. Choose **Level up** at the top star or after the exercise list to confirm readiness.
- **Books** unlocks three titles at a time. Log an individual reading session or finish a title. Finish the set in any order to open the next three. Logged reading resumes across weeks.
- **This Week** shows the seven dated sessions. Weekly gauges count completed days. The gauges under skill names show cumulative progress. The diamond marks the selected practice and gold links show completed branches.

Select an exercise name to see photos, captions and form cues. Where available, use the arrows for more positions. Some examples show a base movement or a harder variation. Read the instructions for the intended setup.

The [training notes](TRAINING.md) cover exercise selection, progression and sources. The book list includes selections from the [National Book Awards](https://www.nationalbook.org/books/on-earth-were-briefly-gorgeous-penguin-press-penguin-random-house/) and the [2025](https://thebookerprizes.com/the-booker-library/prize-years/2025) and [2026 Booker Prizes](https://thebookerprizes.com/the-booker-library/prize-years/2026).

## Development

Edit the plans and reading list in `app/plans.ts`. Calendar, storage migration and progression rules live in `app/planner.ts`. The point at index N in `app/maps.ts` corresponds to level N + 1. Motion animates the camera in `app/sky.tsx` over a procedural star field.

The browser saves guest changes under `highroad.v4`. Migration keeps ranks, finished books, completed sessions, notes and schedule from versions 1–3. Earlier exercise checkmarks are indexed by position, so they reset when the exercise lists change. Older storage keys remain untouched.

The backgrounds were adapted from the supplied image references for this personal app. The 69 local visual references in `public/guides` come from Wikimedia Commons and [Free Exercise DB](https://github.com/yuhonas/free-exercise-db#license--attribution). See `app/photos.ts` for the cue mapping and `app/credits.json` for individual Commons credits and licenses. Check rights to the background imagery and exercise database photos before public release. The database maintainer flags uncertainty about the original image rights.

See the [interface audit](UX-AUDIT.md) for design decisions and testing. See [improvement options](IMPROVEMENTS.md) for the next release.

Run `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm build` to verify changes.


## Account storage

The existing Next.js app serves its own APIs. The [Neon Auth SDK](https://neon.com/docs/auth/quick-start/nextjs-api-only) supplies the email/password client and same-origin auth handlers. The session determines the owner on every progress request. The [Node Postgres pool](https://neon.com/docs/connect/choose-connection) uses the pooled URL on the server. No database URL, password or cookie secret belongs in a browser bundle.

- The CLI links this checkout through the ignored `.neon` file. `neon deploy` reconciles `neon.ts` with that branch. It does not publish the Next.js app.
- In a new environment supply `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL` and a private random `NEON_AUTH_COOKIE_SECRET` of at least 32 characters. Keep the cookie secret stable within a deployment. Both local env files and the branch link are gitignored.
- Run `node --env-file=.env.local scripts/migrate.mjs` to apply the idempotent account table migration to the linked database. The script uses the direct URL. The production branch already has this migration.
- Guest saves and account saves are separate. A first import copies local training history only on request. The signed-in app serializes writes and checks the expected row revision. A stale browser cannot overwrite a newer revision. A conflict requires reloading the saved version and reapplying any unsaved change. Network failures offer retry while the tab remains open.
- In the current Neon configuration, account creation accepts email and password without email verification. Revisit verification and account recovery before a wider launch. For a hosted frontend, register its origin in Neon Auth and set the server-side environment there.

See [verification output](VERIFICATION.md) for the production build and live checks.
