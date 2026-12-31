# How Highroad works

## The loop

1. **Sky.** Opens on the skill last looked at on this device. The skills appear once that is known, so the sky never glides there on its own. Swipe to another. The action bar names the next step: Start, Continue, Read, Level up or Take the MAX test.
2. **Session.** Three stars are the three sessions of the level. Start the workout or practice.
3. **Player.** One movement per page. Done & next checks it, Skip and swiping do not. Finish on the last page marks everything done.
4. **Done.** The session offers the next one. After all three, Level up opens. The first session finished on a day shows that day's Stoic quote. Later ones pass by with a banner.

Every screen has one obvious next step. Anything optional sits behind a tap: program, time breakdown, level list, MAX records.

### Which session is offered

Nothing is scheduled. Any skill can be done on any day, several a day, and repeated.

Within a skill, an unfinished session comes first, then the first dark star, then the one left alone the longest. A session counts for the day it is finished. The next day its star starts fresh and shows when it was last done.

The calendar never marks a day as missed.

### During a workout

- The screen stays on while the player is open. This needs https.
- Logging a set starts the rest: 90 seconds between sets, 60 between circuit exercises or ladder rungs, 120 between rounds or ladders. None between sides or after the last set.
- When rest ends, two bell notes sound and phones that support it vibrate. The bell button turns both off on this device.

## Gestures

| Where          | Swipe left or right                          | Other                            |
| -------------- | -------------------------------------------- | -------------------------------- |
| Sky            | Next or previous skill                       | Tap a star to open its level     |
| Session        | Next or previous session of the level        | Arrows by the title change level |
| Player         | Next or previous page. Never checks anything |                                  |
| Exercise photo | Next or previous photo                       |                                  |
| Calendar       | Next or previous month                       | Tap a day to see what was done   |
| Journal        | Turns the page                               | Left and right arrow keys too    |

- A swipe needs 48px of mostly sideways travel, or 28px for a quick flick. Vertical drags scroll.
- The outer 20px belongs to the phone's own Back gesture.
- The innermost swipe area wins. A dialog never moves the page behind it.
- Every swipe has a button that does the same thing.
- Back returns from a session to the sky, and closes the calendar or journal.

Keyboard: left and right change skill or level, Shift plus left or right changes session, Enter opens, Escape goes back.

## Account

An account is optional and only adds sync.

- **Create account** offers to copy this device's progress.
- **An email that already exists** switches to Sign in and keeps what was typed.
- **Forgot password** emails a code, then sets the new password and signs in.
- **Guests start at once** on this browser's progress, before the server answers. A browser that was signed in waits, so guest data is never shown as the account's.
- **After a finished session**, guests see one line: the progress lives only in this browser, with a link to create an account. Safari clears a site's storage after 7 days without a visit. Don't suggest the Home Screen as a fix: installed apps on iPhone keep separate storage, so a guest would find it empty.
- **The button at the top right** says Sign in or Profile. An alert icon replaces it only when saving fails.
- **Profile** reads like a character sheet: name, level, sessions, books, the three skills and the best MAX results. Name, password, download and sign out are links below. A password change signs out other devices once their cached session ends.
- **Calendar** opens by tapping the top bar, and from the profile. No separate link. One month at a time, by swipe or arrows, up to December. The app is made for 2027: until then the calendar opens on January 2027, and earlier months stay reachable.
- **Journal** opens from its link on the sky. Every day with a finished session has a page: the date, what was done and the quote. Days without one have no page and show no quote. Nothing has to be saved by hand. Undoing the day's only session removes its page.
- **Not available**: Neon Auth can't change an email address, and its delete-account endpoint answers 404. Deleting an account needs its own server route.
- **Server unreachable**: guests carry on. Someone signed in sees a reload message, so guest data is never mistaken for theirs.

## Wording

- Say what a button does: "Start Push", not "Monday · Push".
- "Level" is rank, "session" is one workout, practice or reading. Don't mix them. Avoid "missed", "scheduled" and "this week".
- Errors are one short line saying what happened. The next step is a button beside it, not more text.
- Say why something is locked and what opens it.
