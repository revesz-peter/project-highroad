# Highroad interface audit

## Findings and changes

| Area | Finding | Change |
| --- | --- | --- |
| Star selection | The tilted branch layer could intercept hits above a star or over its label. An enlarged active star could cover a neighbor on small screens. | The scenic layer ignores input. Each overview target ends at the midpoint toward adjacent stars. Branch buttons have a 44px base and an extended caption target. Glow and hover effects leave the target in place. |
| Mobile header | The sessions label stacked above its value, crowding the rail. | Date, level, meter and session count share one line. Checked level 10 with 7/7 sessions at 320px. |
| Navigation | Tiny stars were the only way to reach some earlier levels. | Added list navigation to all skills, including ticks, locks, tier or author, and a return to the current level. The overview identifies the next requirement when a locked star is tapped. |
| Progress | Empty bars looked like partial fills. Weekly sessions and cumulative progress were easy to confuse. | Silver ends frame a recessed empty track. Color scales from exactly zero. Weekly bars count completed dates. The bars below each skill count earned stars. The top meter combines them across the journey. |
| Difficulty and choice | A single route offered little choice. Repeats could be mistaken for advancement. | Each physical level has three independent branches and a gate. Practice can span weeks. A readiness dialog opens from the lit gate or the session actions. Six reading sets allow any order within a set. |
| Phone layout | The week close control crowded the next arrow. The overview extended below short landscape screens. | Gave close a separate target, tightened the date heading, shortened the landscape layout and kept detailed routines scrollable. |
| Exercise guidance | Generated diagrams could be hard to interpret. | Expand names to see sourced photos and instructions. Checkmarks are separate. Longer sequences use photo arrows. Captions describe substitutions and variants. |
| Motion and access | Camera travel and tightly packed labels made orientation difficult. | Reduced the zoom and home scale, retained star parallax, added a diamond for selection, and lit completed lines. Motion honors the reduced-motion preference. Keyboard arrows, Escape, native dialogs, focus indicators, named buttons and list views supplement the sky. |
| Continuity | A later book chosen first could lose its place across weeks. Partial exercise checks could reopen an outdated level. | Resume the latest logged unfinished title. Keep completed dates attached to their original level. New routines use the current exercise list. |

## Verification

- Tested in the in-app browser at 320 × 568, 375 × 812, 390 × 844, 568 × 320, 844 × 390, 1280 × 720 and 1366 × 768. These are browser viewports. Physical phones and screen readers have not been tested.
- Checked hit targets at the centers and above and below each of the 18 stars on each skill in portrait. Repeated the previously failing landscape strength check. Tested all three branch selections and sampled the tap area across the stars and their captions after the tilt changed.
- On a separate production preview, completed strength starting with Legs & core, tested the lock and advancement, reloaded to confirm persistence, finished eight books starting with Vuong, and completed yoga starting with Yin & rest. Checked the filled 7/7 display, advanced from the top star and opened the next week at 0/7 with progress intact. Personal browser progress remained unchanged.
- Checked all four user-supplied reference files, both background textures and 53 local photos by decoding them. Verified every move references a captioned guide. Inspected the goblet squat and Vajrasana in the phone layout. Some photos illustrate a starting position or variation. They cannot assess exercise technique.
- The initial 13 automated tests, TypeScript, lint, production build and whitespace checks passed. Coverage includes each physical level, book sets, duplicate logs, undo, missing assets and migration.

## Before public release

Guest progress is local to this browser and origin. Signed-in progress uses Neon. Earlier levels and completed sessions migrate, while individual exercise checkboxes from old lists reset. Check rights to the adapted skies and the [Free Exercise DB photos](https://github.com/yuhonas/free-exercise-db#license--attribution) before public distribution. Individual Wikimedia credits are linked alongside the photographs.

## Post-integration audit

After the workout and Neon changes, tested the production build in a separate local origin. The test used a disposable Neon account with synthetic training history. The main browser retained the user's original guest progress.

| Flow | Result |
| --- | --- |
| Authentication | At 320 × 568 the email and password fields, account toggle and submit action fit. The one-line sessions count stayed clear of the account button, including at level 11 and 7/7 sessions. |
| Import | Registered a disposable user, chose **Copy to account**, saw the saved status and reloaded. The same finished week and skill ranks returned. The dialog also offers **Start fresh**. |
| Save and reload | At 390 × 844 opened the next week, checked Push-up, signed out and signed back in. The new check persisted. A direct Postgres read verified revision 2 and the same checkbox. |
| Workout navigation | Checked the expandable warm-up, footwork and carry sections, yoga day navigation and shortened Vinyasa guidance. Rechecked landscape at 844 × 390. The small direction-cue timer is available from level 7. Its timing was not tested during physical exercise. |
| Error states | API tests returned 401 when signed out, 403 on mismatched account, 400 on malformed progress and 409 on a stale save. Fixed a same-origin issue with loopback addresses. The UI offers retry after a transient save error and warns before leaving with pending changes. |
| Cleanup | Signed out, removed the temporary user and verified the test progress row was gone. No browser console errors appeared during the final phone flow. |

The full suite now has 15 passing tests. No physical-device, screen reader or offline endurance testing was performed.

## Strength update

The equipment picker keeps one rank and isolates unfinished checks by program. Small diamonds identify tests in the sky and the level list spells out MAX. Checkpoints use four equal progress increments. The week still counts three training dates. The new form separates practice from maximum scores, accepts zero and allows postponing without skipping the checkpoint.

At 375 × 812 on a signed-out production preview, completed all nine branches across the first three levels. Confirmed the third gate stayed locked until the last branch, postponed a test, reopened it from the star, recorded seven pull-ups and advanced. Reloaded and verified level 4, the saved result and the next test at 6. At 320 × 680 checked the single-row session counter, level 4 leg day, the second push press photo and the floor press fallback. The prior program switch check preserved the kettlebell and dumbbell selections independently. These were browser viewport checks. The final meter precision and later-stage programming refinements were verified in code and by build.

## Kettlebell handling and duration

The production preview at 320 × 680 showed three upcoming Strength estimates in the weekly dialog without wrapping the session heading. The level 4 Pull estimate matched the 38-minute breakdown in the workout. Verified the slingshot cue, external demonstration link, halo on Push and the separate exercise checks. After reload at 390 × 844 the slingshot remained checked and the dead clean remained unchecked. Both dead clean photo positions and the alternative were available. These were isolated guest browser checks. A schema test covers the new account field.

The 23 automated tests include the estimated duration for 216 sessions across four programs. Estimated ranges in minutes are Kettlebell 35–57, Dumbbell 30–47, Mixed 36–51 and Monk 30–56. The production build, type check, lint and whitespace checks passed.

## Level menu and local coaching

The level number opens the list. The left and right controls browse unlocked levels, disclose missing branches and open the readiness or MAX dialog. The level number, branch selection and equipment control stay separate. Program options and timing details now open on demand. A completed training week advances to the next week with a free session after confirmation.

The design follows the supplied skill-screen references and the [Skyrim manual's menu overview](https://assets.ctfassets.net/rporu91m20dc/2VLVwistnGywCKuO8CUwCE/12180919f2102d4253bb034b0bb4b632/manual_skyrim-le_pc_en-int.pdf#page=6). Thin rules, a central title and diamonds group the controls. The list remains available as a direct alternative to precise star selection.

Exercise instructions, photos and credits stay inside Highroad. The slingshot and halo paths use short text, direction arrows and a moving bell. Pause and reverse controls are available. The [research notes](STRENGTH.md) retain source references outside the workout.

Tested a separate production preview at 1280 × 800, 375 × 812 and 320 × 680. Checked program and timing menus, the level list, the locked arrow, browsing back and forward, keyboard arrows, slingshot controls and the halo path. After completing three test sessions, the right arrow opened confirmation and advanced from 4 to 5 in a fresh week. All 24 automated tests passed, including the MAX gate and cross-skill arrow rules. These were browser viewport checks.

## Thirty-star paths and workout tracking

The first expanded layout let neighboring paths touch on narrow screens. Replaced the outer web with mirrored paths on the sword blade and guard, five lotus petals and the two pages of a book. Reduced the scale of the side constellations on phones. Every path still has a direct level list. Locked rows now open a read-only preview and scroll into view under the pinned title.

- Checked the local production build at 1280 × 800 and at phone viewport sizes of 375 × 812 and 320 × 680. All 90 star centers resolved to the correct button on the narrowest viewport. Closely spaced stars can still require precision. Use the level list for larger targets.
- Tested the guest flow with a 12 kg floor press on the left. After reload, Resume reopened the movement on the right, with the original set and running rest timer. Undo returned to the first side.
- Verified the level 30 preview was visible on a narrow phone and showed the three strength sessions. No browser warnings or errors were reported during the final check.
- The 29 automated tests include the completed 18-book migration, strength dose parsing, four program types, all advancement gates, paired ladder entries, partial progress, resume and account payload validation. Physical phone testing and a live signed-in round trip for the new fields remain release checks.

## Mobile, sign-in and simplification audit · 30 December 2026

### Why phones failed

| Finding | Severity | Change |
| --- | --- | --- |
| Neon's client calls `crypto.randomUUID` on import. Browsers remove it on plain http outside localhost, so the whole app crashed on a phone over Wi-Fi. Swipes and sign-in both died with it. | Critical | Added a fallback that loads first. |
| Safari drops `Secure` cookies on http. The account was created, then the session vanished. | Critical | On private http addresses only, the server also sets a non-secure copy. |
| Neon rejects any origin except localhost. | Critical | On private http addresses only, same-origin requests are passed on as localhost. |
| The documented dev command listened on this computer only, and dev assets were blocked for other addresses. | High | Added `pnpm dev:phone` and allowed private address ranges in development. |
| Neon's client throws rejections. A wrong password or a used email read as a connection failure. | High | Each case has its own message. A used email switches to Sign in. |
| No way back in after forgetting a password. | High | Added reset by emailed code. |
| A server outage locked guests out of data stored on their own device. | High | Guests continue with local progress. |

### Workflow

| Finding | Change |
| --- | --- |
| Swipes worked only over the constellation. | Added swipes to the whole sky, sessions, player and week. The sky follows the finger. |
| The phone's Back gesture left the app. | Back returns to the sky. |
| "Monday · Push" did not read as an action. | A plaque says Start, Continue, Read, Level up or Take the MAX test. |
| Stars and date tabs both chose the session. | Removed the tabs. The session name, date and three diamonds take one line. |
| MAX records and the rest timer took space on every visit. | Records moved to the level list. The timer appears once an exercise is open. |
| Two forward buttons in the player did the same thing on most pages. | One button, plus Skip when there is something to skip. |
| The bottom bar scrolled away on long sessions. | It stays at the bottom. |
| Swiping through a whole workout left everything unchecked and sent you back to the list. | The last page always finishes the workout, with a link to review the list. |
| The 30-star figures were mirrored grids. | Restored the engraved figures and 18 original stars, with 12 faint stars scattered around them. |
| Finishing a session led nowhere. | It offers the next session. |
| Tapping the week title to return to today was hidden. | Added Back to this week. |
| "Sign in" touched the header on tablets. The next level's label touched the plaque on phones. | Adjusted spacing. |

The three-part header, plaque, descriptions and gauges stay as they were to match Skyrim. About 60 unused style rules were removed.

### Checked

- Playwright with emulated touch at 390 × 844 in Chromium: swipes, scrolling, Back, week, completion and guest use with the server blocked.
- Sign-up, import, reload, sign-out, wrong password, used email and sign-in in WebKit and Chromium, on localhost and a Wi-Fi address, against a production build. The temporary accounts were deleted.
- Layout at 320 × 640, 390 × 844, 844 × 390, 820 × 1180 and 1440 × 810, with no sideways overflow.
- 32 automated tests, types, lint and production build.

### Still open

- Not tested on a physical phone or with a screen reader.
- The reset form and a wrong code were tested. Delivery of the email was not.
- New accounts are not email-verified.
- The live site's address is registered in Neon Auth's trusted domains. Sign-up and sign-in were tested there. Any other public address must be added the same way.
- Image rights need review before a public release.

## December 31, 2026: journal, calendar and motion

Every screen was viewed at 320 × 568, 390 × 844, 844 × 390 and 1440 × 810 in Chromium and WebKit.

| Finding | Change |
| --- | --- |
| Back left the app while the calendar or journal was open on the sky. | Back closes them. |
| Closing the calendar, journal, quote or workout player lost the keyboard focus. | It returns to the button that opened them. |
| Shortcuts such as Ctrl+A also turned a journal page. | Pages turn only on the plain key. |

axe reports no accessibility problems on any screen. All 31 quotes fit their page at every size.

Still open: not tested on a physical phone or with a screen reader.
