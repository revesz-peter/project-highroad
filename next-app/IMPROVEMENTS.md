# Highroad roadmap

Highroad trains the body (Strength, Yoga) and the mind (Books). To become a complete self-improvement app it still needs small daily habits, personal goals and a regular look back.

## Rules that stay

- The Skyrim look, with one clear next step on every screen.
- Nothing is scheduled, no day is marked as missed, and there are no streaks to lose.
- Everything except sync works without an account.
- Use each stage for a week or two before starting the next. Drop what isn't used.

## Stage 1 · Something to rely on daily

| Step                                                    | State                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Separate test database                                  | Done. `pnpm dev:test`                                                                 |
| Open and save without a connection, sync later          | Done                                                                                  |
| Choose a version when two devices disagree              | Done                                                                                  |
| Delete the account, restore from a downloaded file      | Done                                                                                  |
| Confirm the email at sign-up                            | Built and tested. Switched off in production: see [README](README.md#account-storage) |
| A full week on a real phone, with a screen reader check | Open. Needs a person                                                                  |

Done when a whole workout in airplane mode is saved to the account afterwards.

## Stage 2 · Training that adapts

1. **Next weight.** Suggest more, the same or less, from the logged sets and how hard they felt. The lifter always decides. Never infer readiness from attendance.
2. **Swaps.** Replace an exercise that hurts or needs missing equipment, and remember it. Store the movement that was done. Recalculate the time.
3. **Session length.** 30, 45 or 60 minutes. Keep the warm-up, the main lift and rest. Remove optional work first.
4. **Yoga and Books.** Breathing cues, and the page where reading stopped.
5. **Fix mistakes.** Correct a wrong MAX result or a session on the wrong day, without changing rank.

Done when a month of training needs no notes outside the app.

## Stage 3 · The rest of life

| Need       | In the game's terms | How it works                                                                                        |
| ---------- | ------------------- | --------------------------------------------------------------------------------------------------- |
| Habits     | Active Effects      | Up to three small daily ones. One tap each.                                                         |
| Goals      | Quests              | Up to three personal ones, each with a few steps. Finishing one shows "Quest completed" at the top. |
| Reflection | Journal             | One optional line below the day's quote.                                                            |

Habits and quests share one screen, opened from a link beside Journal. They never raise a level. The sky keeps its three constellations.

Done when a normal day takes under a minute, apart from training and reading.

## Stage 4 · Looking back

1. **Progress.** Simple lines for weights, MAX results and sessions per month, in the profile.
2. **Monthly page.** The journal adds what was done, what improved and one question for next month.
3. **Year page.** The same for all of 2027.
4. **Reminders.** Off by default. One phone notification at a chosen time, or a Sunday email. On iPhone, notifications need the app on the home screen.

Done when three months of change can be seen within ten seconds.

## Stage 5 · Opening it to others

1. **First start.** Three skippable questions: equipment, experience, time.
2. **Safety.** A qualified coach checks the exercises, cues and swaps.
3. **Rights.** Check every photo, and the name and look: Skyrim's style belongs to Bethesda.
4. **Legal and support.** Privacy page, terms and a contact address.
5. **Running it.** Error alerts and tested backups.
6. **App stores and payment.** Only if people keep using it after a month.

## Left out on purpose

Calorie counting, social feeds, leaderboards, an AI chat coach, and more than three habits or quests. A web app can't read Apple Health.

## Checks for every release

- A lifter can complete a session with one hand, review it after reload and return to the correct level.
- A locked arrow says what remains. An unlocked arrow never grants credit by itself.
- Strength and Yoga can be followed entirely in the app, also with the connection off.
- Keyboard, reduced motion and narrow screens work.
- Tests, types, lint and a production build pass. Account sync is exercised when saved data changes.
