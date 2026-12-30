import type { TrainingLog } from "./sets"
import {
  type Path,
  pattern,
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
export type Week = { order: Path[]; entries: Record<number, Entry> }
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
  weeks: Record<string, Week>
  schedule: Path[]
}
export const initial: Progress = {
  level: { Strength: 0, Yoga: 0, Books: 0 },
  weeks: {},
  schedule: pattern,
  read: [],
  finished: false,
}
export const storageKey = "highroad.v4"

// Previously finished shelves become the first open group in an expanded catalog.
export function normalizeProgress(data: Progress): Progress {
  if (!data.finished || data.read.length >= levels.Books.length) return data
  return {
    ...data,
    finished: false,
    level: { ...data.level, Books: data.read.length },
  }
}

// Import only training data from the original profile-based app.
export function readProgress(storage: Pick<Storage, "getItem">): Progress {
  const saved = storage.getItem(storageKey)
  if (saved) return normalizeProgress(JSON.parse(saved))
  const v3 = storage.getItem("highroad.v3")
  const previous = v3 ?? storage.getItem("highroad.v2")
  const old = previous ?? storage.getItem("highroad.v1")
  if (!old) return initial
  const prior = JSON.parse(old)
  const convert = (order: string[]) =>
    order.map((p) => (p === "Reading" ? "Books" : (p as Path)))
  const weeks: Progress["weeks"] = {}
  for (const [key, week] of Object.entries(
    prior.weeks as Record<string, Week>
  )) {
    const entries: Week["entries"] = {}
    for (const [index, entry] of Object.entries(week.entries)) {
      // Exercise lists changed. Old checkbox positions no longer identify a movement.
      entries[+index] = { ...entry, checked: [] }
    }
    weeks[key] = { order: convert(week.order), entries }
  }
  const count =
    (prior.level.Books ?? prior.level.Reading) + Number(!!prior.finished)
  return {
    read: Array.from({ length: count }, (_, i) => i),
    weeks,
    schedule: convert(prior.schedule),
    level: {
      Strength: prior.level.Strength,
      Yoga: prior.level.Yoga,
      Books: Math.min(count, levels.Books.length - 1),
    },
    finished: count >= levels.Books.length,
  }
}
export function slots(week: Week, path: Path) {
  return week.order.flatMap((p, i) => (p === path ? [i] : []))
}
// Completed dates retain their original level. Unfinished dates follow advancement.
export function scheduledLevel(data: Progress, week: Week, slot: number) {
  const entry = week.entries[slot]
  if (entry?.done) return entry.level
  const path = week.order[slot]
  return path === "Books" ? currentBook(data) : data.level[path]
}
// Saved strength sessions without a mode predate the selector and used Mixed.
// Pin completed workouts to their original plan. Open dates use the preference.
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
export function sessionAt(
  week: Week,
  slot: number,
  level: number,
  mode?: StrengthMode
) {
  const path = week.order[slot]
  if (path === "Books") return null
  const saved = week.entries[slot]
  const program = workoutMode(saved, level, mode)
  const legacy =
    program === "Kettlebell" &&
    saved?.done &&
    saved.level === level &&
    !saved.bellVersion
  const plan =
    path === "Strength"
      ? legacy
        ? originalBell
        : programs[program]
      : levels.Yoga
  return plan[level].sessions[slots(week, path).indexOf(slot)]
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
export function monday(date: Date) {
  return shift(date, -((date.getDay() + 6) % 7))
}
export function dateText(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}
export function range(date: Date) {
  return dateText(date) + " – " + dateText(shift(date, 6))
}
export function getWeek(data: Progress, key: string): Week {
  return data.weeks[key] ?? { order: data.schedule, entries: {} }
}
export function saveEntry(
  data: Progress,
  key: string,
  slot: number,
  entry: Entry
): Progress {
  const week = getWeek(data, key)
  const path = week.order[slot]
  if (
    !unlocked(data, path, entry.level) ||
    (path !== "Books" && entry.level !== data.level[path])
  )
    return data
  if (week.entries[slot]?.done && week.entries[slot].level !== entry.level)
    return data
  return {
    ...data,
    weeks: {
      ...data.weeks,
      [key]: { ...week, entries: { ...week.entries, [slot]: entry } },
    },
  }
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
  // Resume the most recently logged unfinished choice, even across weeks.
  for (const key of Object.keys(data.weeks).sort().reverse()) {
    const week = data.weeks[key]
    const entry = week.entries[week.order.indexOf("Books")]
    if (
      entry?.done &&
      !data.read.includes(entry.level) &&
      unlocked(data, "Books", entry.level)
    )
      return entry.level
  }
  const next = levels.Books.findIndex((_, i) => !data.read.includes(i))
  return next < 0 ? levels.Books.length - 1 : next
}
export function branchesDone(data: Progress, path: Path, level: number) {
  if (path === "Books")
    return [0, 1, 2].map((n) => data.read.includes(groupStart(level) + n))
  if (level < data.level[path]) return [true, true, true]
  // A missed day can be made up in a later week. Repeats only light one star.
  const done = [false, false, false]
  for (const week of Object.values(data.weeks)) {
    slots(week, path).forEach((slot, i) => {
      const entry = week.entries[slot]
      if (entry?.done && entry.level === level) done[i] = true
    })
  }
  return done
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
  return Object.values(data.weeks).reduce(
    (sum, week) =>
      sum + Object.values(week.entries).filter((entry) => entry.done).length,
    0
  )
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

// The weekday as a slot. Monday is 0.
export function weekday(date: Date) {
  return (date.getDay() + 6) % 7
}

// Work in progress comes first, then today's session, then the earliest open one.
export function firstSlot(
  data: Progress,
  week: Week,
  path: Path,
  today?: number
) {
  const indices = slots(week, path)
  const done = branchesDone(data, path, data.level[path])
  if (path === "Strength") {
    const mode = data.strengthMode ?? "Kettlebell"
    const active = indices
      .filter((i, n) => {
        const e = week.entries[i]
        return (
          !done[n] &&
          e &&
          !e.done &&
          e.level === data.level.Strength &&
          (e.training?.[mode] || (e.mode === mode && e.checked.length))
        )
      })
      .sort(
        (a, b) =>
          (week.entries[b].training?.[mode]?.updated ?? 0) -
          (week.entries[a].training?.[mode]?.updated ?? 0)
      )
    if (active.length) return active[0]
  }
  if (
    today !== undefined &&
    week.order[today] === path &&
    !week.entries[today]?.done &&
    !done[indices.indexOf(today)]
  )
    return today
  return (
    indices.find((i, n) => !done[n] && !week.entries[i]?.done) ??
    indices.find((i) => !week.entries[i]?.done) ??
    indices[0]
  )
}
export function advanceLevel(
  data: Progress,
  key: string,
  slot: number,
  level?: number
): Progress {
  const week = getWeek(data, key)
  const path = week.order[slot]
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
    return week.entries[slot]?.done
      ? result
      : saveEntry(result, key, slot, {
          level: book,
          done: true,
          checked: [],
          note: week.entries[slot]?.note ?? "",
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
