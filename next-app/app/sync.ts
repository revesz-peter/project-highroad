import {
  characterLevel,
  dateText,
  initial,
  normalizeProgress,
  sessionName,
  sessionsDone,
  type Progress,
  type Session,
} from "./planner"

// Signed-in progress is kept on the device first and sent to the account after.
// Pure rules, tested without React.
export type Account = { id: string; email: string; name: string }
export type Copy = {
  account: Account
  // The saved version these changes started from.
  revision: number
  progress: Progress
  // Holds changes the account doesn't have yet.
  unsent: boolean
}
export type Saved = {
  account: Account
  revision: number
  progress: Progress | null
}

// The id of the account this browser is signed in to. Older versions stored "1".
export const signedInKey = "highroad.signed-in"
export const copyKey = (id: string) => "highroad.account." + id

export function readCopy(
  storage: Pick<Storage, "getItem">,
  id: string | null
): Copy | null {
  const saved = id && storage.getItem(copyKey(id))
  if (!saved) return null
  try {
    const copy = JSON.parse(saved) as Copy
    if (copy.account.id !== id || typeof copy.revision !== "number") return null
    return { ...copy, progress: normalizeProgress(copy.progress) }
  } catch {
    return null
  }
}

// What to do when the account answers.
// take: nothing waits here, so the account's version is shown.
// send: the account hasn't changed since, so this device's changes go up.
// ask: both changed. Only the person can choose.
export function reconcile(
  copy: Copy | null,
  saved: Saved
): "take" | "send" | "ask" {
  if (!copy?.unsent || copy.account.id !== saved.account.id) return "take"
  return copy.revision === saved.revision ? "send" : "ask"
}

export function copyOf(saved: Saved): Copy {
  return {
    account: saved.account,
    revision: saved.revision,
    progress: normalizeProgress(saved.progress ?? initial),
    unsent: false,
  }
}

// Tells two versions apart: the totals, then what only this one has.
export function summary(data: Progress, other: Progress) {
  const same = (a: Session, b: Session) =>
    a.path === b.path &&
    a.branch === b.branch &&
    a.level === b.level &&
    a.date === b.date &&
    a.done === b.done
  const extra = data.journal.filter(
    (s) => s.done && !other.journal.some((o) => same(s, o))
  )
  const count = sessionsDone(data)
  const names = extra
    .slice(-2)
    .reverse()
    .map((s) => sessionName(s) + " on " + dateText(new Date(s.date + "T12:00")))
  return (
    `Level ${characterLevel(data)}, ${count} ${count === 1 ? "session" : "sessions"}.` +
    (names.length
      ? " Only here: " +
        names.join(", ") +
        (extra.length > 2 ? ` and ${extra.length - 2} more` : "") +
        "."
      : "")
  )
}
