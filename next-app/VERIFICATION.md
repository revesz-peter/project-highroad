# Production build and service verification

Run from the Next.js project root. The web server was local. Both backend services were on the requested Neon production branch. The web app has not been published to a hosting service.

## Provisioning

```text
$ npm i -g neon@latest
changed 160 packages in 12s

$ neon init -y --org-id org-little-sound-24607384 --project-id empty-boat-68894756 --branch production --services postgres,auth
  Project  linked
  Config   neon.ts created

$ neon deploy
→ Applying to branch production (br-green-scene-bhs9h4qj)
No changes — branch production already matches the policy.
Utilized services: Postgres, Neon Auth
Pulled 7 Neon variables into .env.local

$ node --env-file=.env.local scripts/migrate.mjs
Migration 001 verified · highroad_progress ready true
```

The previous CLI login was valid. The CLI installer also configured its user-level plugins for Claude Code, Claude Desktop, Codex, Cursor and VS Code, and skills and MCP for Hermes and Zed. It skipped the unavailable GitHub Copilot CLI. The Neon Auth deployment warning about the missing SDK, handler and cookie secret was resolved. The schema-only test branch passed the same migration before the production run and was removed. Local environment variables and project link are ignored by Git.

## Command output

Relevant lines from the final run follow. The build finished successfully before the start command ran.

```text
$ npm run build
▲ Next.js 16.5.3 (Turbopack)
- Environments: .env.local
✓ Compiled successfully in 1168ms
✓ Finished TypeScript in 3.5s
✓ Collecting page data using 7 workers in 612ms
✓ Generating static pages using 7 workers (5/5) in 425ms
✓ Finalizing page optimization in 16ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/auth/[...path]
├ ƒ /api/progress
└ ○ /icon.svg

$ npm run start -- --hostname 127.0.0.1 --port 32716
▲ Next.js 16.5.3
✓ Ready in 128ms

$ HIGHROAD_TEST_ACCOUNT=temporary node --env-file=.env.local scripts/check-neon.mjs
GET /api/progress 401
PUT /api/progress 401
POST /api/auth/sign-up/email 200
GET /api/auth/get-session 200
GET /api/progress 200
PUT /api/progress 403
PUT /api/progress 400
PUT /api/progress 200
PUT /api/progress 409
PUT /api/progress 200
Postgres revision 2 verified against the API payload
POST /api/auth/sign-out 200
GET /api/progress 401
POST /api/auth/sign-in/email 200
GET /api/auth/get-session 200
GET /api/progress 200
PASS restored completed session and partial exercise checks after fresh sign-in
POST /api/auth/sign-out 200
Temporary test account removed and progress cleanup verified

$ pnpm test
# tests 15
# suites 0
# pass 15
# fail 0
```

TypeScript, lint and whitespace checks passed. The intentional negative checks exercise anonymous requests, a field identifying a different account, invalid data and a stale row version. The integration script creates a temporary user, verifies the database independently and removes the account. Its use assumes the CLI is linked to the same project and email verification and signup emails are disabled, as they were for this test.

## Phone flow

The separate browser signup and import exercise produced the following database check and cleanup result.

```text
UI import and subsequent exercise save · revision 2 exercise check true
Temporary UI test account and progress removed: true
```

See the [interface audit](UX-AUDIT.md) for the layouts and flows. The production preview was stopped after testing. The normal local app remains available on port 3000.

## Problems encountered

The first production write test returned 403 instead of the expected anonymous 401. Next.js normalized the loopback IP in the internal request URL. Checking the actual HTTP Host and protocol against the browser Origin fixed it. The final build passed the live tests. The dependency installer reported peer-range warnings from existing ESLint plugins on ESLint 10. Lint completed cleanly. Email verification was off on the supplied Neon branch. No verification messages were sent or tested.

## Strength programs and MAX records

Final run with the new progress fields, using the local production server and a disposable Neon account. TypeScript, lint and whitespace checks exited successfully. The schema accepts older progress without the new optional fields. No database migration was needed.

```text
$ pnpm test
# tests 20
# pass 20
# fail 0

$ npm run build
✓ Compiled successfully in 1533ms
Finished TypeScript in 4.2s
✓ Generating static pages using 7 workers (5/5) in 241ms

$ npm run start -- --hostname 127.0.0.1 --port 32716
$ HIGHROAD_TEST_ACCOUNT=temporary node --env-file=.env.local scripts/check-neon.mjs
GET /api/progress 401
PUT /api/progress 401
POST /api/auth/sign-up/email 200
GET /api/auth/get-session 200
GET /api/progress 200
PUT /api/progress 403
PUT /api/progress 400
PUT /api/progress 200
PUT /api/progress 409
PUT /api/progress 200
Postgres revision 2 verified against the API payload
POST /api/auth/sign-out 200
GET /api/progress 401
POST /api/auth/sign-in/email 200
GET /api/auth/get-session 200
GET /api/progress 200
PASS restored program, MAX record, completed session and per-mode checks after fresh sign-in
POST /api/auth/sign-out 200
Temporary test account removed and progress cleanup verified
```

The 401, 403, 400 and 409 responses were expected checks for unauthenticated access, a mismatched account, malformed input and a stale revision. See [the interface audit](UX-AUDIT.md) for the guest milestone walkthrough.
