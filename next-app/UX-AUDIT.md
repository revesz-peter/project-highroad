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
