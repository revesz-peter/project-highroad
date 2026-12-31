import type { TrainingLog } from "./sets"
import {
  type Path,
  levels,
  programs,
  originalBell,
  type StrengthMode,
} from "./plans"

export type Entry = {
  level: number
  done: boolean
  checked: number[]
  note: string
  mode?: StrengthMode
  training?: Partial<Record<StrengthMode, TrainingLog>>
  bellVersion?: 2
  otherChecks?: Partial<Record<StrengthMode, number[]>>
}
// One finished or started session. The date is the day it was done, or last
// touched while unfinished. Nothing is planned ahead.
export type Session = Entry & { path: Path; branch: number; date: string }
export const testExercises = [
  "Push-ups",
  "Pull-ups",
  "Knee push-ups",
  "Kettlebell goblet squat",
  "Dumbbell squat",
] as const
export type MaxTest = {
  level: number
  exercise: (typeof testExercises)[number]
  date: string
  reps: number
  kg?: number
  practice?: boolean
}
export type Progress = {
  maxTests?: MaxTest[]
  strengthMode?: StrengthMode
  level: Record<Path, number>
  read: number[]
  finished: boolean
  journal: Session[]
}
export const initial: Progress = {
  level: { Strength: 0, Yoga: 0, Books: 0 },
  journal: [],
  read: [],
  finished: false,
}
export const storageKey = "highroad.v5"

// Up to v4, sessions lived in dated weeks with a fixed skill per weekday.
type Weeks = Record<string, { order: Path[]; entries: Record<string, Entry> }>
export type WeeklyProgress = Omit<Progress, "journal"> & {
  weeks: Weeks
  schedule: Path[]
}

function touched(entry: Entry) {
  return Math.max(
    0,
    ...Object.values(entry.training ?? {}).map((log) => log.updated)
  )
}
function started(entry: Entry) {
  return !!(
    entry.checked.length ||
    entry.training ||
    entry.note ||
    Object.values(entry.otherChecks ?? {}).some((checks) => checks.length)
  )
}

// Finished sessions keep the day their sets were logged, or else their planned
// day. Work done ahead of its planned day must not land in the future.
export function fromWeeks(
  weeks: Weeks,
  level: Progress["level"],
  today = dateKey(new Date())
) {
  const journal: Session[] = []
  const drafts = new Map<string, Session>()
  for (const key of Object.keys(weeks).sort()) {
    const { order, entries } = weeks[key]
    for (const [slot, entry] of Object.entries(entries)) {
      const path = order[+slot]
      const branch =
        path === "Books"
          ? entry.level % 3
          : order.slice(0, +slot).filter((p) => p === path).length
      const time = touched(entry)
      const planned = dateKey(shift(new Date(key + "T12:00:00"), +slot))
      const date = time ? dateKey(new Date(time)) : planned
      const session = {
        ...entry,
        path,
        branch,
        date: date > today ? today : date,
      }
      if (entry.done) journal.push(session)
      else if (started(entry) && entry.level === level[path]) {
        const other = drafts.get(path + branch)
        if (!other || touched(other) <= time) drafts.set(path + branch, session)
      }
    }
  }
  return [...journal, ...drafts.values()]
}

// Reads any stored version. Previously finished shelves become the first open
// group in an expanded catalog.
export function normalizeProgress(saved: Progress | WeeklyProgress): Progress {
  let data: Progress
  // A test version kept quotes here. The server does not accept them.
  if ("pages" in saved) {
    saved = { ...saved }
    delete (saved as { pages?: unknown }).pages
  }
  if ("weeks" in saved) {
    const { weeks, schedule, ...rest } = saved
    void schedule
    data = { ...rest, journal: fromWeeks(weeks, rest.level) }
  } else data = saved
  if (!data.finished || data.read.length >= levels.Books.length) return data
  return {
    ...data,
    finished: false,
    level: { ...data.level, Books: data.read.length },
  }
}

// Import only training data from the original profile-based app.
export function readProgress(storage: Pick<Storage, "getItem">): Progress {
  const saved = storage.getItem(storageKey) ?? storage.getItem("highroad.v4")
  if (saved) return normalizeProgress(JSON.parse(saved))
  const v3 = storage.getItem("highroad.v3")
  const previous = v3 ?? storage.getItem("highroad.v2")
  const old = previous ?? storage.getItem("highroad.v1")
  if (!old) return initial
  const prior = JSON.parse(old)
  const weeks: Weeks = {}
  for (const [key, week] of Object.entries(prior.weeks as Weeks)) {
    const entries: Weeks[string]["entries"] = {}
    for (const [index, entry] of Object.entries(week.entries)) {
      // Exercise lists changed. Old checkbox positions no longer identify a movement.
      entries[index] = { ...entry, checked: [] }
    }
    weeks[key] = {
      order: (week.order as string[]).map((p) =>
        p === "Reading" ? "Books" : (p as Path)
      ),
      entries,
    }
  }
  const count =
    (prior.level.Books ?? prior.level.Reading) + Number(!!prior.finished)
  const level = {
    Strength: prior.level.Strength,
    Yoga: prior.level.Yoga,
    Books: Math.min(count, levels.Books.length - 1),
  }
  return {
    read: Array.from({ length: count }, (_, i) => i),
    journal: fromWeeks(weeks, level),
    level,
    finished: count >= levels.Books.length,
  }
}
// Saved strength sessions without a mode predate the selector and used Mixed.
// Pin completed workouts to their original plan. Open ones use the preference.
export function workoutMode(
  saved: Entry | undefined,
  level: number,
  preference: StrengthMode = "Kettlebell"
): StrengthMode {
  return saved?.done && saved.level === level
    ? (saved.mode ?? "Mixed")
    : preference
}
export function workoutEntry(
  saved: Entry | undefined,
  level: number,
  mode: StrengthMode,
  branch = 0
): Entry {
  if (!saved || saved.level !== level)
    return {
      level,
      mode,
      checked: [],
      done: false,
      note: "",
      ...(mode === "Kettlebell" ? { bellVersion: 2 as const } : {}),
    }
  const previous = saved.mode ?? "Mixed"
  if (saved.done) return saved
  if (mode === "Kettlebell" && !saved.bellVersion) {
    // Migrate only the kettlebell checks, even when another mode was active.
    const before = originalBell[level].sessions[branch].moves
    const now = programs.Kettlebell[level].sessions[branch].moves
    const migrate = (checks: number[]) =>
      checks.filter(
        (i) =>
          before[i] &&
          before[i][0] === now[i]?.[0] &&
          before[i][1] === now[i]?.[1]
      )
    saved = {
      ...saved,
      bellVersion: 2,
      ...(previous === mode
        ? { checked: migrate(saved.checked) }
        : saved.otherChecks?.Kettlebell
          ? {
              otherChecks: {
                ...saved.otherChecks,
                Kettlebell: migrate(saved.otherChecks.Kettlebell),
              },
            }
          : {}),
    }
  }
  if (previous === mode) return saved
  const otherChecks = { ...saved.otherChecks, [previous]: saved.checked }
  const checked = otherChecks[mode] ?? []
  delete otherChecks[mode]
  return { ...saved, mode, checked, otherChecks }
}
// The routine behind a session. Books have none.
export function planFor(
  path: Path,
  branch: number,
  level: number,
  mode?: StrengthMode
) {
  if (path === "Books") return null
  const plan =
    path === "Strength" ? programs[mode ?? "Kettlebell"] : levels.Yoga
  return plan[level].sessions[branch]
}
export function dateKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-")
}
export function shift(date: Date, n: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n, 12)
}
export function dateText(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

// What a star shows today: the session finished today, or else the open one.
// Finished on an earlier day, it starts fresh and can be repeated.
export function sessionFor(
  data: Progress,
  path: Path,
  branch: number,
  level: number,
  today: string
) {
  const same = data.journal.filter(
    (s) => s.path === path && s.branch === branch && s.level === level
  )
  return (
    same.find((s) => s.done && s.date === today) ?? same.find((s) => !s.done)
  )
}
// Replaces the open or same-day record of this star. Earlier days never change.
export function saveSession(
  data: Progress,
  path: Path,
  branch: number,
  date: string,
  entry: Entry
): Progress {
  const { level } = entry
  if (
    !unlocked(data, path, level) ||
    (path === "Books" ? level % 3 !== branch : level !== data.level[path])
  )
    return data
  const journal = data.journal.filter(
    (s) =>
      s.path !== path ||
      s.branch !== branch ||
      s.level !== level ||
      (s.done && s.date !== date)
  )
  if (entry.done || started(entry))
    journal.push({ ...entry, path, branch, date })
  return { ...data, journal }
}
export function lastDone(
  data: Progress,
  path: Path,
  branch: number,
  level: number
) {
  return data.journal.reduce<string | undefined>(
    (last, s) =>
      s.done &&
      s.path === path &&
      s.branch === branch &&
      s.level === level &&
      s.date > (last ?? "")
        ? s.date
        : last,
    undefined
  )
}

// Book stars come in groups of three. Rank counts finished books while
// the set tracks exactly which stars were chosen, including out of order.
export function groupStart(index: number) {
  return index - (index % 3)
}
export function unlocked(data: Progress, path: Path, index: number) {
  return (
    Number.isInteger(index) &&
    index >= 0 &&
    index < levels[path].length &&
    (path === "Books"
      ? groupStart(index) <= groupStart(data.level.Books)
      : index <= data.level[path])
  )
}
export function currentBook(data: Progress) {
  // Resume the most recently logged unfinished book.
  let last: Session | undefined
  for (const s of data.journal)
    if (
      s.path === "Books" &&
      s.done &&
      !data.read.includes(s.level) &&
      unlocked(data, "Books", s.level) &&
      s.date >= (last?.date ?? "")
    )
      last = s
  if (last) return last.level
  const next = levels.Books.findIndex((_, i) => !data.read.includes(i))
  return next < 0 ? levels.Books.length - 1 : next
}
export function branchesDone(data: Progress, path: Path, level: number) {
  if (path === "Books")
    return [0, 1, 2].map((n) => data.read.includes(groupStart(level) + n))
  if (level < data.level[path]) return [true, true, true]
  // Repeats only light one star.
  return [0, 1, 2].map((branch) =>
    data.journal.some(
      (s) =>
        s.done && s.path === path && s.level === level && s.branch === branch
    )
  )
}
export function milestone(level: number) {
  return (
    Number.isInteger(level) &&
    level >= 0 &&
    level < levels.Strength.length &&
    (level + 1) % 3 === 0
  )
}

export function needsTest(data: Progress, path: Path, level: number) {
  return (
    path === "Strength" &&
    level === data.level.Strength &&
    milestone(level) &&
    !data.maxTests?.some((result) => result.level === level)
  )
}

export function weightedTest(exercise: MaxTest["exercise"]) {
  return exercise === "Kettlebell goblet squat" || exercise === "Dumbbell squat"
}

export function validTest(result: MaxTest) {
  const { level, exercise, kg, reps } = result
  return (
    milestone(level) &&
    testExercises.includes(exercise) &&
    Number.isInteger(reps) &&
    reps >= 0 &&
    reps <= 999 &&
    (weightedTest(exercise)
      ? result.practice === true && kg !== undefined && kg > 0 && kg <= 500
      : kg === undefined)
  )
}

export function recordTest(data: Progress, result: MaxTest): Progress {
  if (
    !validTest(result) ||
    !needsTest(data, "Strength", result.level) ||
    !branchesDone(data, "Strength", result.level).every(Boolean)
  )
    return data
  return { ...data, maxTests: [...(data.maxTests ?? []), result] }
}

export function previousTest(
  data: Progress,
  result: Pick<MaxTest, "exercise" | "kg" | "practice" | "level">
) {
  return data.maxTests
    ?.filter(
      (t) =>
        t.level < result.level &&
        t.exercise === result.exercise &&
        t.kg === result.kg &&
        !!t.practice === !!result.practice
    )
    .sort((a, b) => b.level - a.level)[0]
}

// The number in the header: one plus every level gained.
export function characterLevel(data: Progress) {
  return 1 + data.level.Strength + data.level.Yoga + data.level.Books
}

export function sessionsDone(data: Progress) {
  return data.journal.filter((s) => s.done).length
}

// Every date of a month with the sessions finished on it. Months count from
// year 0, so 2026-12 is 2026 * 12 + 11.
export function monthDays(data: Progress, month: number) {
  const year = Math.floor(month / 12)
  const length = new Date(year, (month % 12) + 1, 0).getDate()
  return Array.from({ length }, (_, i) => {
    const date = new Date(year, month % 12, i + 1, 12)
    const key = dateKey(date)
    return {
      date,
      key,
      sessions: data.journal.filter((s) => s.done && s.date === key),
    }
  })
}

// The app is made for 2027, so the calendar and the journal start there. Later
// years follow by themselves, and anything done earlier stays within reach.
export const startYear = 2027
export function journalYear(today: string) {
  return Math.max(startYear, Number(today.slice(0, 4)))
}

// Every day with something finished, oldest first. Each is a journal page.
export function doneDays(data: Progress) {
  return [
    ...new Set(data.journal.filter((s) => s.done).map((s) => s.date)),
  ].sort()
}
export function sessionName({ path, level, branch, mode }: Session) {
  return path === "Books"
    ? levels.Books[level].name
    : planFor(path, branch, level, mode ?? "Mixed")!.name
}

// The month of the earliest finished session, or undefined.
export function firstMonth(data: Progress) {
  const first = data.journal
    .filter((s) => s.done)
    .map((s) => s.date)
    .sort()[0]
  if (!first) return
  const [year, month] = first.split("-").map(Number)
  return year * 12 + month - 1
}

// One line per exercise: the heaviest weight, then the most reps.
export function bestTests(data: Progress) {
  const best = new Map<MaxTest["exercise"], MaxTest>()
  for (const t of data.maxTests ?? []) {
    const top = best.get(t.exercise)
    const heavier = (t.kg ?? 0) - (top?.kg ?? 0)
    if (!top || heavier > 0 || (!heavier && t.reps > top.reps))
      best.set(t.exercise, t)
  }
  return [...best.values()]
}

// The session on offer: work in progress first, then the first dark star, then
// the one left alone the longest.
export function nextBranch(data: Progress, path: Path) {
  if (path === "Books") return { branch: currentBook(data) % 3, resumed: false }
  const level = data.level[path]
  const mode = data.strengthMode ?? "Kettlebell"
  const done = branchesDone(data, path, level)
  const open = data.journal
    .filter((s) => {
      if (s.done || s.path !== path || s.level !== level || done[s.branch])
        return false
      if (path === "Yoga") return s.checked.length > 0
      const sets = Object.values(s.training?.[mode]?.sets ?? {})
      return (
        sets.some((records) => records.length) ||
        ((s.mode ?? "Mixed") === mode && s.checked.length > 0)
      )
    })
    .sort((a, b) => b.date.localeCompare(a.date) || touched(b) - touched(a))[0]
  if (open) return { branch: open.branch, resumed: true }
  const dark = done.indexOf(false)
  if (dark >= 0) return { branch: dark, resumed: false }
  const dates = done.map((_, i) => lastDone(data, path, i, level) ?? "")
  return { branch: dates.indexOf([...dates].sort()[0]), resumed: false }
}
export function advanceLevel(
  data: Progress,
  path: Path,
  date: string,
  level?: number
): Progress {
  const current = data.level[path]
  if (path === "Books") {
    const book = level ?? currentBook(data)
    if (
      data.finished ||
      data.read.includes(book) ||
      !unlocked(data, path, book)
    )
      return data
    const read = [...data.read, book]
    const result = {
      ...data,
      read,
      finished: read.length === levels.Books.length,
      level: {
        ...data.level,
        Books: Math.min(read.length, levels.Books.length - 1),
      },
    }
    // Finishing a book counts as reading that day.
    return sessionFor(data, path, book % 3, book, date)?.done
      ? result
      : saveSession(result, path, book % 3, date, {
          level: book,
          done: true,
          checked: [],
          note: "",
        })
  }
  if (
    (level !== undefined && level !== current) ||
    current === levels[path].length - 1 ||
    needsTest(data, path, current) ||
    !branchesDone(data, path, current).every(Boolean)
  )
    return data
  return { ...data, level: { ...data.level, [path]: current + 1 } }
}

// Milestone levels split credit across three branches and one test.
export function earnedStars(data: Progress, path: Path) {
  if (path === "Books") return data.read.length
  const level = data.level[path]
  const count = branchesDone(data, path, level).filter(Boolean).length
  if (path === "Strength" && milestone(level)) {
    return level + (count + Number(!needsTest(data, path, level))) / 4
  }
  return level + count / 3
}

// Arrow navigation cannot change rank. A ready gate still needs confirmation.
export function levelStep(
  data: Progress,
  path: Path,
  level: number,
  step: -1 | 1
) {
  const target = level + step
  if (unlocked(data, path, target)) return "browse"
  if (step === -1) return "end"
  if (path === "Books") return target === levels.Books.length ? "end" : "locked"
  if (!branchesDone(data, path, level).every(Boolean))
    return level === levels[path].length - 1 && !needsTest(data, path, level)
      ? "end"
      : "locked"
  if (needsTest(data, path, level)) return "test"
  return target === levels[path].length ? "end" : "advance"
}

// What a change earned, for the message on screen. Undoing earns nothing.
export type Gain = {
  kind: "level" | "book" | "test" | "session"
  path: Path
  // The level reached, or the level or book worked on.
  level: number
  branch: number
  // Whether a new star was lit.
  lit: boolean
}
export function gained(before: Progress, after: Progress): Gain | undefined {
  for (const path of ["Strength", "Yoga"] as const)
    if (after.level[path] > before.level[path])
      return {
        kind: "level",
        path,
        level: after.level[path],
        branch: 0,
        lit: true,
      }
  if (after.read.length > before.read.length) {
    const book = after.read.at(-1)!
    return {
      kind: "book",
      path: "Books",
      level: book,
      branch: book % 3,
      lit: true,
    }
  }
  if ((after.maxTests?.length ?? 0) > (before.maxTests?.length ?? 0))
    return {
      kind: "test",
      path: "Strength",
      level: after.level.Strength,
      branch: 0,
      lit: false,
    }
  if (sessionsDone(after) <= sessionsDone(before)) return
  const { path, level, branch } = after.journal.filter((s) => s.done).at(-1)!
  return {
    kind: "session",
    path,
    level,
    branch,
    lit: path !== "Books" && !branchesDone(before, path, level)[branch],
  }
}
