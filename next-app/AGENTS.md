<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Highroad

A personal strength, yoga and reading log that looks and feels like Skyrim's skill menu. Next.js App Router, React, plain CSS, Neon Postgres and Neon Auth. One page, no routes.

Read before changing the interface:

- [UI.md](UI.md): the Skyrim look, which parts are fixed, tokens and components
- [UX.md](UX.md): screens, workflows, gestures and wording
- [UX-AUDIT.md](UX-AUDIT.md): what was found, fixed and still open

### Where things live

| Path                                                    | Holds                                                                      |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| `app/page.tsx`                                          | View state, sky and session navigation, history                            |
| `app/hud.tsx`                                           | Header rail, bottom bar                                                    |
| `app/sky.tsx`, `app/maps.ts`, `app/sigils.tsx`          | Constellations, session stars, star field                                  |
| `app/practice.tsx`, `app/guided-session.tsx`            | Session page and step-by-step player                                       |
| `app/account.tsx`                                       | Progress loading and saving, account dialog                                |
| `app/workout-aids.ts`                                   | Screen wake lock, rest sound and vibration                                 |
| `app/profile.tsx`                                       | Signed-in profile: character sheet, name, password, download               |
| `app/calendar.tsx`                                      | Month calendar and suggested week, in the profile and from the header rail |
| `app/manifest.ts`, `app/apple-icon.png`, `public/icons` | Home-screen install                                                        |
| `app/use-swipe.ts`                                      | The only swipe implementation                                              |
| `app/planner.ts`, `app/sets.ts`, `app/timing.ts`        | Pure rules. Tested, no React                                               |
| `app/plans.ts`                                          | Programs, poses and books                                                  |
| `lib/auth/local-http.ts`, `proxy.ts`                    | Sign-in over plain http on private networks                                |
| `lib/progress-schema.ts`                                | Validation of saved progress                                               |

### Commands

`pnpm dev`, `pnpm dev:phone` (reachable over Wi-Fi), `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.

Run test, typecheck and lint after every change. For interface changes, also check 320 × 640, 390 × 844, 844 × 390 and 1440 × 810.

### Rules

- Keep saved data readable. A change to `Progress` needs a matching change in `progress-schema.ts` and a migration test.
- `journal` holds every session with the day it was done. Never tie a skill to a weekday. Saved weeks from v4 and older are converted by `fromWeeks`.
- Rank changes only through `advanceLevel`. Swipes and arrows never grant credit.
- Guests must be able to use everything except sync, even when the server is down.
- `lib/random-uuid.ts` must be imported before `@neon/auth/next`. Without it the app crashes on a phone over http.
- The Neon auth client throws rejected requests. Read the server's code from `error.error.code`.
- The local http bridge must never apply to https or public hosts.
- `.env.local` points at the production Neon branch. Delete any test account you create.
- Pictures in `public/guides` are WebP, at most 1000px. Phones cache them for a month, so give a changed picture a new name.
- `STRENGTH.md` and `TRAINING.md` hold the training research. Read them before editing exercises.
