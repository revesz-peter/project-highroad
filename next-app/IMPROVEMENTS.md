# Highroad development order

Keep the constellation view focused on choosing a skill. Put details where they help someone finish a session. Each step should leave the existing calendar, MAX records and level history usable.

## Now available

- The sword, lotus and book each have 30 stars. The level list previews locked sessions and reading prompts. Exercise checks and logged sets illuminate the approach to each branch.
- Strength supports optional weight and rep records by movement, program, side and ladder rung. A previous matching workout is available inside the exercise.
- The Strength home shortcut resumes an unfinished branch. Side selection and the rest deadline persist on reload. Test on a physical phone and with a disposable signed-in account before release.

## Next release · Training history

1. **Use recorded results to guide the next session.** Offer a same-load repeat when reps fell short or a side was missed. Let the user opt into a lighter week. Ask about form and recovery before suggesting any increase. Never infer readiness from attendance.
2. **Improve readability during a set.** Offer an optional single-exercise view with larger type, a visible timer and the current side. Keep the full list one tap away.
3. **Remember easier alternatives.** Allow a lifter to replace a swing with a deadlift or an overhead press with a floor press. Store the performed movement and its dose, and show both on review. Let users switch back on the next visit. Recalculate the session estimate from the chosen exercises.
4. **Make MAX records correctable.** Allow editing a mistyped result without changing rank. Compare only the same exercise, weight and effort type. Suggest the previously chosen test and show the last comparable result. A corrected score should update the comparison without creating a duplicate milestone.

## Second release · Improve daily use

5. **Make phone sessions reliable offline.** Cache the active session, cues and media. Keep unsynced changes separate by account, retry safely and show conflicts before replacing newer progress. Test airplane mode, reload, reconnect and sign-out.
6. **Finish the local movement library.** Prioritize the clean catch, reverse lunge, suitcase march and swing reset. Replace partial photo examples with matching licensed sequences. Keep movement paths for handoffs. Have a qualified coach check cues and substitutions. Complete the image rights review before public distribution.
7. **Offer shorter and longer workouts.** Build 30, 45 and 60 minute versions using the saved movements and actual session durations. Preserve warm-up, recovery and the main lift. Remove optional work first. Keep speed and max effort separate from the clock.

## Third release · Expand the other paths

8. **Improve Yoga and Books.** Add optional breathing cues and saved pose variations to Yoga. Resume Books from a saved page or chapter and remember reading sessions across weeks. Use the same simple level controls.
9. **Personalize the starting plan.** Ask only about available equipment, experience, session length and reading interests. Let users skip setup or revise choices later. Keep previous achievements intact when a preference changes.

## Checks for every release

- A lifter can complete a session with one hand, review it after reload and return to the correct level.
- A locked arrow identifies what remains. An unlocked arrow never grants credit by itself.
- Strength and Yoga can be followed entirely in the app. Test keyboard navigation, reduced motion and narrow screens.
- Run the planner tests, TypeScript, lint and a production build. Exercise account sync when changing saved data.
