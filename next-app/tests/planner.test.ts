import { test } from "node:test"
import { swipeStep } from "../app/use-swipe"
import {
  bridgeCookies,
  localHost,
  localRequestHeaders,
  privateHost,
} from "../lib/auth/local-http"
import { strict as assert } from "node:assert"
import {
  advanceLevel,
  recordTest,
  needsTest,
  previousTest,
  characterLevel,
  sessionsDone,
  bestTests,
  monthDays,
  firstMonth,
  branchesDone,
  nextBranch,
  earnedStars,
  unlocked,
  currentBook,
  dateKey,
  readProgress,
  planFor,
  sessionFor,
  lastDone,
  initial,
  saveSession,
  shift,
  doneDays,
  type Progress,
  journalYear,
} from "../app/planner"
import { quoteOf } from "../app/quotes"
import { copyKey, copyOf, readCopy, reconcile, summary } from "../app/sync"
import { books, pattern, strength } from "../app/plans"

const key = "2026-12-28"
const log = { level: 0, checked: [0], done: true, note: "8 kg" }

test("all 30 levels require three different stars, in any order", () => {
  for (const path of ["Strength", "Yoga"] as const) {
    let data = initial
    assert.equal(levels[path].length, 30)
    for (let level = 0; level < 30; level++) {
      const day = dateKey(shift(new Date(2026, 11, 28), level * 2))
      const later = dateKey(shift(new Date(2026, 11, 28), level * 2 + 1))
      const entry = { ...log, level }
      assert.equal(data.level[path], level)
      assert.equal(unlocked(data, path, level + 1), false)
      assert.equal(
        saveSession(data, path, 2, day, { ...entry, level: level + 1 }),
        data
      )
      assert.equal(earnedStars(data, path), level)
      data = saveSession(data, path, 2, day, entry)
      const checkpoint = path === "Strength" && (level + 1) % 3 === 0
      assert.equal(
        earnedStars(data, path),
        level + (checkpoint ? 1 / 4 : 1 / 3)
      )
      assert.equal(nextBranch(data, path).branch, 0)
      // A repeat on another day is kept, but lights no second star.
      data = saveSession(data, path, 2, later, entry)
      data = saveSession(data, path, 0, later, entry)
      assert.equal(advanceLevel(data, path, later), data)
      data = saveSession(data, path, 1, later, entry)
      assert.equal(advanceLevel(data, path, later, level + 1), data)
      assert.ok(branchesDone(data, path, level).every(Boolean))
      data = saveSession(data, path, 1, later, { ...entry, done: false })
      assert.equal(advanceLevel(data, path, later), data)
      data = saveSession(data, path, 1, later, entry)
      assert.equal(needsTest(data, path, level), checkpoint)
      if (checkpoint) {
        assert.equal(earnedStars(data, path), level + 0.75)
        assert.equal(advanceLevel(data, path, later), data)
        data = recordTest(data, {
          level,
          exercise: "Push-ups",
          date: later,
          reps: level,
        })
        assert.equal(data.maxTests?.length, (level + 1) / 3)
        assert.equal(needsTest(data, path, level), false)
      }
      assert.equal(earnedStars(data, path), level + 1)
      data = advanceLevel(data, path, later)
      assert.equal(data.journal.length, (level + 1) * 4)
    }
    assert.equal(data.level[path], 29)
    assert.equal(data.level.Books, 0)
    assert.equal(earnedStars(data, path), 30)
  }
})
test("book sets allow choices but reject skips and duplicate finishes", () => {
  let data = advanceLevel(initial, "Books", key, 2)
  assert.equal(currentBook(data), 0)
  assert.equal(advanceLevel(data, "Books", key, 2), data)
  assert.equal(advanceLevel(data, "Books", key, 3), data)
  data = advanceLevel(data, "Books", key, 0)
  assert.equal(unlocked(data, "Books", 3), false)
  data = advanceLevel(data, "Books", key, 1)
  assert.equal(unlocked(data, "Books", 3), true)
  assert.equal(currentBook(data), 3)
  assert.deepEqual(data.read, [2, 0, 1])
  assert.deepEqual(
    data.journal.map((s) => [s.level, s.branch, s.date]),
    [2, 0, 1].map((n) => [n, n, key])
  )
})
test("reading can span days, with one advancement per finished book", () => {
  const saved = saveSession(initial, "Books", 0, key, log)
  assert.equal(saved.level.Books, 0)
  // Finishing on a day already logged adds no second session.
  assert.equal(advanceLevel(saved, "Books", key).journal.length, 1)
  let data = advanceLevel(saved, "Books", "2027-01-04")
  assert.equal(data.level.Books, 1)
  assert.deepEqual(
    data.journal.map((s) => [s.date, s.level, s.done]),
    [
      [key, 0, true],
      ["2027-01-04", 0, true],
    ]
  )
  for (let i = 1; i < books.length; i++)
    data = advanceLevel(data, "Books", "2027-01-04")
  assert.equal(data.finished, true)
  assert.equal(data.level.Books, books.length - 1)
})

import { levels, paths } from "../app/plans"
import { maps, project } from "../app/maps"
test("each star opens a unique level and stays on the map in its focused projection", () => {
  for (const path of paths) {
    const { points, links } = maps[path]
    assert.equal(points.length, levels[path].length)
    assert.equal(new Set(links.flat()).size, points.length)
    for (const [x, y] of points) {
      for (const node of points) {
        const [u, v] = project(node, (160 - x) / 510, (y - 135) / 460, 1.035)
        assert.ok(
          u > 0 && u < 320 && v > 0 && v < 270,
          path + " " + u + " " + v
        )
      }
    }
  }
})
test("each level has three routines and yoga cycles through three styles", () => {
  for (const path of ["Strength", "Yoga"] as const) {
    for (const [i, level] of levels[path].entries()) {
      const names = level.sessions.map((s) => s.name)
      assert.equal(new Set(names).size, 3)
      if (path === "Yoga")
        assert.deepEqual(names, ["Hatha", "Slow Vinyasa", "Yin & rest"])
      for (const [index, s] of level.sessions.entries()) {
        assert.equal(planFor(path, index, i), s)
        for (const move of s.moves) assert.ok(move.every(Boolean))
      }
    }
  }
})
test("old progress is carried over without profile fields or stale exercise checks", () => {
  const order = pattern.map((p) => (p === "Books" ? "Reading" : p))
  const previous = {
    profile: { age: 26 },
    finished: false,
    level: { Reading: 3, Yoga: 1, Strength: 2 },
    schedule: order,
    weeks: { [key]: { order, entries: { 0: log } } },
  }
  const restored = readProgress({
    getItem: (k) => (k === "highroad.v1" ? JSON.stringify(previous) : null),
  })
  assert.equal("profile" in restored, false)
  assert.equal(restored.level.Books, 3)
  assert.deepEqual(restored.journal, [
    { ...log, checked: [], path: "Strength", branch: 0, date: key },
  ])
})

import { lifts, poses, yoga, programs, strengthModes } from "../app/plans"
import { eightPhotos, liftPhotos, posePhotos, photoFile } from "../app/photos"
import { existsSync, readdirSync } from "node:fs"
test("each guide has captioned, local photographs with no orphan files", () => {
  const files = new Set<string>()
  for (const frames of [
    eightPhotos,
    ...Object.values(liftPhotos),
    ...Object.values(posePhotos),
  ]) {
    assert.ok(frames.length)
    for (const [file, cue] of frames) {
      assert.ok(cue && existsSync("public/guides/" + photoFile(file)), file)
      files.add(photoFile(file))
    }
  }
  assert.deepEqual(
    [...files].sort(),
    readdirSync("public/guides")
      .filter((f) => /\.(?:webp|gif)$/.test(f))
      .sort()
  )
})

test("all four programs have matching guides for each exercise", () => {
  const used = new Set<string>()
  for (const { sessions } of Object.values(programs).flat()) {
    const moves = sessions.flatMap((s) => s.moves)
    assert.ok(moves.length)
    for (const [name, , , guide] of moves) {
      assert.ok("lift" in guide)
      assert.equal(lifts[guide.lift][0], name)
      assert.ok(liftPhotos[guide.lift].length)
      used.add(guide.lift)
    }
  }
  assert.equal(used.size, Object.keys(lifts).length)
  for (const { sessions } of yoga) {
    for (const [name, , , guide] of sessions.flatMap((s) => s.moves)) {
      assert.ok("pose" in guide)
      assert.equal(poses[guide.pose][0], name)
      assert.ok(posePhotos[guide.pose].length)
    }
  }
})

test("the previous book list rolls forward and sessions survive updated plans", () => {
  const saved = {
    ...initial,
    level: { Strength: 1, Yoga: 2, Books: 9 },
    finished: true,
    weeks: { [key]: { order: pattern, entries: { 0: log, 1: log } } },
    schedule: pattern,
  }
  const migrated = readProgress({
    getItem: (k) => (k === "highroad.v2" ? JSON.stringify(saved) : null),
  })
  assert.deepEqual(migrated.level, { Strength: 1, Yoga: 2, Books: 10 })
  assert.equal(migrated.finished, false)
  assert.deepEqual(
    migrated.journal.map((s) => [s.path, s.branch, s.date, s.checked]),
    [
      ["Strength", 0, key, []],
      ["Yoga", 0, "2026-12-29", []],
    ]
  )
})

test("a completed v3 shelf continues at the first new set", () => {
  const restored = readProgress({
    getItem: (k) =>
      k === "highroad.v3"
        ? JSON.stringify({
            ...initial,
            weeks: {},
            finished: true,
            level: { Books: 11, Yoga: 8, Strength: 10 },
          })
        : null,
  })
  assert.equal(currentBook(restored), 12)
  assert.equal(restored.finished, false)
  assert.equal(restored.level.Strength, 10)
  assert.equal(unlocked(restored, "Books", 15), false)
})

test("an out-of-order reading choice stays current until it is finished", () => {
  const saved = saveSession(initial, "Books", 2, key, { ...log, level: 2 })
  assert.equal(currentBook(saved), 2)
  assert.equal(nextBranch(saved, "Books").branch, 2)
  // A star only takes its own book.
  assert.equal(
    saveSession(initial, "Books", 1, key, { ...log, level: 2 }),
    initial
  )
  const next = advanceLevel(saved, "Books", key)
  assert.deepEqual(next.read, [2])
  assert.equal(currentBook(next), 0)
})

test("any skill can be done on any day, and repeated", () => {
  const thursday = "2026-12-31"
  const entry = { level: 0, done: true, checked: [], note: "" }
  let data = initial
  // Three strength sessions and yoga on one day.
  for (const n of [2, 0, 1])
    data = saveSession(data, "Strength", n, thursday, entry)
  data = saveSession(data, "Yoga", 1, thursday, entry)
  assert.equal(sessionsDone(data), 4)
  assert.ok(branchesDone(data, "Strength", 0).every(Boolean))
  // Finished today it shows as done. Tomorrow the star starts fresh.
  assert.equal(sessionFor(data, "Yoga", 1, 0, thursday)?.done, true)
  assert.equal(sessionFor(data, "Yoga", 1, 0, "2027-01-01"), undefined)
  data = saveSession(data, "Yoga", 1, "2027-01-01", entry)
  assert.equal(sessionsDone(data), 5)
  assert.equal(lastDone(data, "Yoga", 1, 0), "2027-01-01")
  assert.equal(earnedStars(data, "Yoga"), 1 / 3)
  // Undo removes that day only.
  data = saveSession(data, "Yoga", 1, "2027-01-01", { ...entry, done: false })
  assert.equal(lastDone(data, "Yoga", 1, 0), thursday)
  assert.equal(sessionsDone(data), 4)
  // The next level is open on the same day.
  data = advanceLevel(data, "Strength", thursday)
  data = saveSession(data, "Strength", 0, thursday, { ...entry, level: 1 })
  assert.deepEqual(branchesDone(data, "Strength", 1), [true, false, false])
})

test("a session started one day counts for the day it is finished", () => {
  const open = { level: 0, done: false, checked: [1], note: "" }
  let data = saveSession(initial, "Yoga", 1, "2026-12-29", open)
  assert.deepEqual(nextBranch(data, "Yoga"), { branch: 1, resumed: true })
  assert.equal(sessionFor(data, "Yoga", 1, 0, "2026-12-31")?.checked[0], 1)
  data = saveSession(data, "Yoga", 1, "2026-12-31", { ...open, done: true })
  assert.deepEqual(
    data.journal.map((s) => s.date),
    ["2026-12-31"]
  )
  assert.deepEqual(nextBranch(data, "Yoga"), { branch: 0, resumed: false })
})

test("dated weeks become a journal", () => {
  const entry = { level: 0, checked: [], note: "", done: true }
  const time = new Date(2026, 11, 15, 18).getTime()
  const training = { Kettlebell: { updated: time, sets: {} } }
  const weekly = {
    level: { Strength: 1, Yoga: 0, Books: 0 },
    read: [],
    finished: false,
    schedule: pattern,
    weeks: {
      "2026-12-14": {
        order: pattern,
        entries: {
          // Planned for Monday, logged on Tuesday.
          0: { ...entry, training },
          1: { ...entry, done: false, checked: [2] },
          2: { ...entry, done: false, checked: [0] },
          3: { ...entry, done: false },
          6: { ...entry, level: 2 },
        },
      },
      // Done ahead of its planned day.
      "2026-12-21": { order: pattern, entries: { 5: entry } },
    },
  }
  const journal = fromWeeks(weekly.weeks, weekly.level, "2026-12-23")
  assert.deepEqual(
    journal.map((s) => [s.path, s.branch, s.date, s.done]),
    [
      ["Strength", 0, "2026-12-15", true],
      ["Books", 2, "2026-12-20", true],
      ["Yoga", 2, "2026-12-23", true],
      // Unfinished work stays only where it can still be continued.
      ["Yoga", 0, "2026-12-15", false],
    ]
  )
  const converted = normalizeProgress(weekly)
  assert.equal("weeks" in converted || "schedule" in converted, false)
  assert.deepEqual(converted.level, weekly.level)
  assert.equal(normalizeProgress(converted), converted)
  // The server takes the old shape from a tab that was already open.
  for (const progress of [weekly, converted])
    assert.ok(updateSchema.safeParse({ ...envelope, progress }).success)
  // Both local versions are read. The new one wins.
  const stored: Record<string, string> = {
    "highroad.v4": JSON.stringify(weekly),
  }
  const read = () => readProgress({ getItem: (k) => stored[k] ?? null })
  assert.equal(read().journal.length, 4)
  stored[storageKey] = JSON.stringify(initial)
  assert.equal(read().journal.length, 0)
})

test("mixed weeks keep a squat, hinge, vertical pull, push, row and core work", () => {
  for (const level of programs.Mixed) {
    const keys = new Set(
      level.sessions.flatMap((s) =>
        s.moves.map(([, , , guide]) => ("lift" in guide ? guide.lift : ""))
      )
    )
    for (const group of [
      ["goblet", "vestSquat", "squat"],
      ["kdead", "hinge"],
      ["assisted", "pull"],
      ["vest", "push", "floor"],
      ["row", "krow"],
      ["plank", "twist"],
    ]) {
      assert.ok(
        group.some((k) => [...keys].some((l) => l === k)),
        level.name + " missing " + group.join("/")
      )
    }
  }
})
test("all yoga levels keep a gentle day and support shorter practices", () => {
  for (const level of yoga) {
    const [steady, flow, rest] = level.sessions
    assert.ok(steady.moves.some(([name]) => name.includes("Vajrasana")))
    assert.ok(flow.guide.includes("halve"))
    assert.ok(rest.moves.some(([name]) => name.includes("butterfly")))
    assert.ok(rest.moves.at(-1)?.[0].includes("Savasana"))
  }
})

import { workoutEntry, workoutMode } from "../app/planner"
import { updateSchema } from "../lib/progress-schema"

test("default strength program uses one kettlebell and isolated modes never require other equipment", () => {
  assert.equal(workoutMode(undefined, 0), "Kettlebell")
  assert.equal(strength, programs.Kettlebell)
  for (const program of strengthModes) {
    assert.equal(programs[program].length, 30)
    for (const [index, level] of programs[program].entries()) {
      const names = level.sessions.map((s) => s.name)
      assert.deepEqual(names, ["Push", "Pull", "Legs & core"])
      for (const [branch, routine] of level.sessions.entries()) {
        assert.equal(planFor("Strength", branch, index, program), routine)
        assert.equal(
          new Set(routine.moves.map((m) => m[0])).size,
          routine.moves.length
        )
        const descriptions = routine.moves
          .map((m) => m[0] + " " + m[2])
          .join(" ")
        if (program === "Kettlebell" || program === "Dumbbell") {
          assert.ok(
            routine.moves.every((m) =>
              m[0].toLowerCase().includes(program.toLowerCase())
            )
          )
          assert.doesNotMatch(
            descriptions,
            program === "Kettlebell"
              ? /dumbbell|vest|pull.up/i
              : /kettlebell|vest|pull.up/i
          )
        }
        if (program === "Monk") {
          assert.doesNotMatch(descriptions, /dumbbell|vest|pull.up/i)
          assert.match(descriptions, /kettlebell/i)
          assert.ok(
            routine.moves.some(
              (m) => !m[0].toLowerCase().includes("kettlebell")
            )
          )
        }
        if (index < 6) assert.doesNotMatch(descriptions, /kettlebell swing/i)
        if (routine.ladder) assert.match(routine.moves[0][1], /–/)
      }
    }
  }
})
test("equipment changes isolate partial checks and pin completed sessions without extra stars", () => {
  const old = { ...log, done: false }
  let data = saveSession(initial, "Strength", 0, key, old)
  const shown = () => sessionFor(data, "Strength", 0, 0, key)
  const kb = workoutEntry(old, 0, "Kettlebell")
  assert.deepEqual(kb.checked, [])
  data = saveSession(data, "Strength", 0, key, { ...kb, checked: [2] })
  const db = workoutEntry(shown(), 0, "Dumbbell")
  assert.deepEqual(db.checked, [])
  data = saveSession(data, "Strength", 0, key, { ...db, checked: [1] })
  assert.deepEqual(workoutEntry(shown(), 0, "Mixed").checked, [0])
  const restored = workoutEntry(shown(), 0, "Kettlebell")
  assert.deepEqual(restored.checked, [2])
  data = saveSession(data, "Strength", 0, key, { ...restored, done: true })
  assert.equal(workoutMode(shown(), 0, "Dumbbell"), "Kettlebell")
  assert.equal(earnedStars(data, "Strength"), 1 / 3)
  assert.equal(advanceLevel(data, "Strength", key), data)
  assert.equal(workoutMode(log, 0), "Mixed")
  assert.equal(workoutMode(log, 1), "Kettlebell")
})
test("Neon validation and local storage retain the program, old payloads and per-mode progress", () => {
  const payload = {
    account: "4392a084-f5b3-4753-9821-79a7f874e126",
    revision: 0,
    progress: initial,
  }
  assert.ok(updateSchema.safeParse(payload).success)
  for (const strengthMode of strengthModes) {
    const progress = saveSession(
      { ...initial, strengthMode },
      "Strength",
      0,
      key,
      {
        ...log,
        mode: strengthMode,
        otherChecks: { Dumbbell: [2] },
      }
    )
    const response = updateSchema.parse({ ...payload, progress })
    assert.deepEqual(response.progress, progress)
    assert.deepEqual(
      readProgress({ getItem: () => JSON.stringify(response.progress) }),
      progress
    )
  }
  assert.equal(
    updateSchema.safeParse({
      ...payload,
      progress: { ...initial, strengthMode: "invalid" },
    }).success,
    false
  )
})

test("MAX records require all branches, compare matching efforts only and serialize to the account", () => {
  const result = {
    level: 2,
    exercise: "Kettlebell goblet squat",
    kg: 12,
    practice: true,
    date: key,
    reps: 0,
  } as const
  let data: typeof initial = {
    ...initial,
    level: { ...initial.level, Strength: 2 },
  }
  assert.equal(recordTest(data, result), data)
  for (const branch of [0, 1, 2])
    data = saveSession(data, "Strength", branch, key, { ...log, level: 2 })
  for (const bad of [
    { level: 5 },
    { kg: undefined },
    { kg: 0 },
    { reps: -1 },
    { reps: 0.1 },
    { exercise: "Pull-ups" as const },
  ]) {
    assert.equal(recordTest(data, { ...result, ...bad }), data)
  }
  data = recordTest(data, result)
  assert.equal(recordTest(data, result), data)
  const next = { ...result, level: 5 }
  assert.deepEqual(previousTest(data, next), result)
  assert.equal(previousTest(data, { ...next, kg: 16 }), undefined)
  assert.equal(previousTest(data, { ...next, practice: false }), undefined)
  assert.equal(
    previousTest(data, { ...next, exercise: "Dumbbell squat" }),
    undefined
  )
  const payload = {
    account: "4392a084-f5b3-4753-9821-79a7f874e126",
    revision: 0,
    progress: data,
  }
  assert.deepEqual(updateSchema.parse(payload).progress, data)
  for (const maxTests of [
    [result, result],
    [next],
    [{ ...result, date: "today" }],
    [{ ...result, kg: -1 }],
  ]) {
    assert.equal(
      updateSchema.safeParse({ ...payload, progress: { ...data, maxTests } })
        .success,
      false
    )
  }
})
test("all kettlebell sessions use moving lifts and progress to linked full-body work", () => {
  const names = strength.flatMap((level) =>
    level.sessions.flatMap((s) => s.moves.map((m) => m[0]))
  )
  assert.doesNotMatch(names.join(" "), /hold|plank/i)
  for (const move of [
    "push press",
    "reverse lunge",
    "clean + push press",
    "squat to press",
    "swing",
    "march",
  ]) {
    assert.ok(names.some((name) => name.includes(move)))
  }
})

import { sessionTime } from "../app/timing"
test("all strength workouts include 30–60 minutes of practice, rest and recovery", () => {
  for (const mode of strengthModes) {
    for (const [level, stage] of programs[mode].entries()) {
      for (const plan of stage.sessions) {
        const time = sessionTime(plan, level)
        assert.ok(
          time.total >= 30 && time.total <= 60,
          [mode, level + 1, plan.name, time.total].join(" ")
        )
        assert.ok(time.main > time.rest && time.rest > 0)
        assert.equal(!!time.skill, mode === "Kettlebell")
      }
    }
  }
})

test("only matching partial checks carry over", () => {
  const level = 3
  const old = { ...log, mode: "Kettlebell" as const, checked: [0, 1, 2], level }
  const open = workoutEntry({ ...old, done: false }, level, "Kettlebell", 1)
  assert.deepEqual(open.checked, [1, 2])
  const inactive = workoutEntry(
    {
      ...old,
      done: false,
      mode: "Dumbbell",
      otherChecks: { Kettlebell: [0, 1, 2] },
    },
    level,
    "Kettlebell",
    1
  )
  assert.deepEqual(inactive.checked, [1, 2])
  assert.deepEqual(inactive.otherChecks?.Dumbbell, [0, 1, 2])
  const done = { ...open, checked: [0, 1, 2, 3, 4], done: true }
  const data = saveSession(
    { ...initial, level: { ...initial.level, Strength: level } },
    "Strength",
    1,
    key,
    done
  )
  assert.equal(done.bellVersion, 2)
  const stored = updateSchema.parse({
    account: "4392a084-f5b3-4753-9821-79a7f874e126",
    revision: 0,
    progress: data,
  })
  assert.deepEqual(stored.progress, data)
})

test("one-bell drills, combinations and session budgets follow the progression", () => {
  for (const [level, stage] of strength.entries()) {
    assert.equal(stage.sessions[1].handling?.drill, "pass")
    assert.equal(
      stage.sessions[0].handling?.drill,
      level >= 3 ? "halo" : "pass"
    )
    assert.equal(
      stage.sessions[2].handling?.drill,
      level >= 5 ? "eight" : "pass"
    )
    for (const s of stage.sessions) {
      const t = sessionTime(s, level)
      assert.ok(t.total >= 35 && t.total <= 57)
      assert.equal(t.skill, level < 6 ? 3 : 4.5)
    }
  }
  for (const [rank, branch, lift] of [
    [4, 1, "clean"],
    [7, 1, "deadSwing"],
    [9, 2, "cleanSquat"],
    [13, 2, "cleanLunge"],
    [16, 2, "cleanPress"],
  ] as const) {
    assert.deepEqual(strength[rank - 1].sessions[branch].moves[0][3], { lift })
  }
  assert.equal(sessionTime(strength[0].sessions[0], 0).total, 36)
  assert.equal(sessionTime(strength[17].sessions[0], 17).total, 57)
})

import { levelStep } from "../app/planner"
test("level arrows browse reviews, show locks and require the right gate", () => {
  assert.equal(levelStep(initial, "Strength", 0, -1), "end")
  assert.equal(levelStep(initial, "Strength", 0, 1), "locked")
  assert.equal(levelStep(initial, "Books", 0, 1), "browse")
  assert.equal(levelStep(initial, "Books", 2, 1), "locked")
  for (const path of ["Strength", "Yoga"] as const) {
    let data = { ...initial, level: { ...initial.level, [path]: 2 } }
    assert.equal(levelStep(data, path, 2, -1), "browse")
    assert.equal(levelStep(data, path, 1, 1), "browse")
    for (const i of [0, 1, 2])
      data = saveSession(data, path, i, key, { ...log, level: 2 })
    assert.equal(
      levelStep(data, path, 2, 1),
      path === "Strength" ? "test" : "advance"
    )
    if (path === "Strength") {
      data = recordTest(data, {
        level: 2,
        date: key,
        exercise: "Push-ups",
        reps: 8,
      })
      assert.equal(levelStep(data, path, 2, 1), "advance")
    }
    assert.equal(data.level[path], 2)
  }
})

import {
  gained,
  fromWeeks,
  normalizeProgress,
  storageKey,
} from "../app/planner"
import {
  approach,
  loadLabel,
  setTarget,
  previousSets,
  updateSets,
  restAfter,
  type LoggedSet,
} from "../app/sets"
import { difficulty } from "../app/plans"

const envelope = {
  account: "4392a084-f5b3-4753-9821-79a7f874e126",
  revision: 5,
}

test("finished v4 shelves continue at book 19 in guest and account progress", () => {
  const finished = {
    ...initial,
    read: Array.from({ length: 18 }, (_, i) => 17 - i),
    finished: true,
    level: { Strength: 17, Yoga: 8, Books: 17 },
  }
  const restored = normalizeProgress(finished)
  assert.deepEqual(
    restored,
    readProgress({ getItem: () => JSON.stringify(finished) })
  )
  assert.equal(currentBook(restored), 18)
  assert.equal(restored.finished, false)
  assert.equal(restored.level.Strength, 17)
  assert.equal(unlocked(restored, "Books", 21), false)
  assert.deepEqual(
    updateSchema.parse({ ...envelope, progress: restored }).progress,
    restored
  )
  assert.equal(new Set(books.map((b) => b.name)).size, 30)
})

test("all mastery stars connect back to earlier levels with distinct tap centers", () => {
  for (const path of paths) {
    const { points, links } = maps[path]
    for (const [i, [x, y]] of points.entries()) {
      assert.ok(difficulty(i))
      for (const [u, v] of points.slice(0, i))
        assert.ok(Math.hypot(u - x, v - y) >= 24)
      if (i >= 18)
        assert.ok(
          links.some((link) =>
            link.some((n, k) => n === i && (link[k - 1] < i || link[k + 1] < i))
          ),
          path + " star " + (i + 1)
        )
    }
  }
  for (const mode of strengthModes)
    assert.equal(
      new Set(programs[mode].slice(18).map((s) => JSON.stringify(s.sessions)))
        .size,
      12
    )
  assert.ok(
    yoga[29].sessions[1].moves.some(([name]) =>
      name.includes("Warrior III to tree")
    )
  )
})

test("all strength doses fit the log, including timed circuits, steps and ladders", () => {
  for (const mode of strengthModes)
    for (const level of programs[mode])
      for (const plan of level.sessions)
        for (const i of plan.moves.keys()) {
          const target = setTarget(plan, i, [])
          assert.ok(target.total > 0 && target.total <= 32)
          assert.ok(target.reps > 0 && Number.isInteger(target.reps))
        }
  assert.equal(loadLabel("press"), "kg each")
  assert.equal(loadLabel("vest"), "Vest kg")
  assert.equal(loadLabel("push"), null)
  assert.equal(setTarget(programs.Monk[4].sessions[2], 2, []).unit, "sec")
  assert.equal(
    setTarget(programs.Kettlebell[0].sessions[0], 3, []).unit,
    "steps"
  )
})

test("right-first ladder resumes by side and rung, completes, then undoes without changing rank", () => {
  const plan = strength[6].sessions[0]
  let entry = workoutEntry(undefined, 6, "Kettlebell")
  const records: LoggedSet[] = []
  for (let n = 0; n < 12; n++) {
    const target = setTarget(plan, 0, records)
    assert.equal(target.reps, 1 + (Math.floor(n / 2) % 3))
    assert.equal(
      target.position,
      "Ladder " + (1 + Math.floor(n / 6)) + " · Rung " + target.reps
    )
    if (n > 0) assert.equal(target.side, n % 2 ? "Left" : "Right")
    records.push({ reps: target.reps, kg: 12, side: n % 2 ? "Left" : "Right" })
    entry = updateSets(entry, "Kettlebell", plan, 0, records.slice(), n + 1)
    assert.equal(entry.checked.includes(0), n === 11)
    assert.ok(
      Math.abs(approach(plan, entry, "Kettlebell") - (n + 1) / 60) < 1e-8
    )
  }
  assert.equal(
    updateSets(entry, "Kettlebell", plan, 0, [...records, records[0]], 20),
    entry
  )
  entry = updateSets(entry, "Kettlebell", plan, 0, records.slice(0, -1), 22)
  assert.deepEqual(entry.checked, [])
  assert.equal(entry.level, 6)
})

test("resume, timer and previous sets survive a program change and a storage round trip", () => {
  const plan = strength[0].sessions[1]
  const records = [{ reps: 5, kg: 12.5 }]
  const partial = updateSets(
    workoutEntry(undefined, 0, "Kettlebell"),
    "Kettlebell",
    plan,
    0,
    records,
    7
  )
  const training = partial.training!.Kettlebell!
  const entry = {
    ...partial,
    training: { Kettlebell: { ...training, restUntil: 1900000000000 } },
  }
  const data = saveSession(initial, "Strength", 1, key, entry)
  const restored = readProgress({
    getItem: () =>
      JSON.stringify(
        updateSchema.parse({ ...envelope, progress: data }).progress
      ),
  })
  assert.deepEqual(restored, data)
  assert.deepEqual(nextBranch(restored, "Strength"), {
    branch: 1,
    resumed: true,
  })
  assert.equal(
    nextBranch({ ...restored, strengthMode: "Dumbbell" }, "Strength").resumed,
    false
  )
  const switched = workoutEntry(entry, 0, "Dumbbell")
  assert.deepEqual(
    workoutEntry(switched, 0, "Kettlebell").training,
    entry.training
  )
  assert.equal(previousSets(restored, "Kettlebell", "kdead"), undefined)
  const done = saveSession(restored, "Strength", 1, key, {
    ...entry,
    done: true,
  })
  assert.equal(nextBranch(done, "Strength").resumed, false)
  assert.deepEqual(previousSets(done, "Kettlebell", "kdead"), records)
  // The finished session on screen isn't its own last time.
  assert.equal(
    previousSets(done, "Kettlebell", "kdead", done.journal[0]),
    undefined
  )
  for (const invalid of [
    { kg: -5, reps: 2 },
    { reps: 1.5 },
    { reps: 5, side: "Both" },
  ]) {
    const progress = saveSession(initial, "Strength", 1, key, {
      ...entry,
      training: {
        Kettlebell: { ...training, sets: { kdead: [invalid as LoggedSet] } },
      },
    })
    assert.equal(
      updateSchema.safeParse({ ...envelope, progress }).success,
      false
    )
  }
})

test("swipes need clear sideways travel", () => {
  assert.equal(swipeStep(-60, 10), 1)
  assert.equal(swipeStep(60, -10), -1)
  assert.equal(swipeStep(-40, 0), 0)
  assert.equal(swipeStep(-60, 50), 0)
  assert.equal(swipeStep(-32, 4, 120), 1)
  assert.equal(swipeStep(-32, 4, 600), 0)
})

test("the auth bridge covers plain http on private hosts only", () => {
  for (const host of [
    "localhost:3000",
    "127.0.0.1",
    "192.168.0.5:3000",
    "10.1.2.3",
    "172.20.0.2",
    "mac.local:3000",
  ])
    assert.ok(privateHost(host), host)
  for (const host of [
    "highroad.app",
    "172.32.0.1",
    "8.8.8.8",
    "192.168.0.5.evil.com",
    "localhost.evil.com",
  ])
    assert.ok(!privateHost(host), host)
  const request = (host: string, protocol = "http") =>
    new Request("http://localhost/api", {
      headers: { host, "x-forwarded-proto": protocol },
    })
  assert.equal(localHost(request("192.168.0.5:3000")), "192.168.0.5:3000")
  assert.equal(localHost(request("192.168.0.5:3000", "https")), null)
  assert.equal(localHost(request("highroad.app")), null)
})

test("the auth bridge copies cookies and vouches only for its own origin", () => {
  const host = "192.168.0.5:3000"
  const response = new Response(null)
  response.headers.append(
    "set-cookie",
    "__Secure-neon-auth.session_token=a=b; Path=/; HttpOnly; Secure; SameSite=Lax"
  )
  assert.deepEqual(bridgeCookies(response).headers.getSetCookie(), [
    "__Secure-neon-auth.session_token=a=b; Path=/; HttpOnly; Secure; SameSite=Lax",
    "http-neon-auth.session_token=a=b; Path=/; HttpOnly; SameSite=Lax",
  ])
  const own = localRequestHeaders(
    new Headers({
      cookie:
        "http-neon-auth.session_token=new=1; __Secure-neon-auth.session_token=old; x=1",
      origin: "http://" + host,
    }),
    host
  )
  assert.equal(own.get("cookie"), "__Secure-neon-auth.session_token=new=1; x=1")
  assert.equal(own.get("origin"), "http://localhost:3000")
  const foreign = localRequestHeaders(
    new Headers({ origin: "http://evil.example" }),
    host
  )
  assert.equal(foreign.get("origin"), "http://evil.example")
})

test("rest follows sides, rungs, rounds and exercise changes", () => {
  const log = (n: number) => Array.from({ length: n }, () => ({ reps: 5 }))
  for (const mode of strengthModes)
    for (const level of programs[mode])
      for (const plan of level.sessions)
        plan.moves.forEach(([, dose], i) => {
          const { total } = setTarget(plan, i, [])
          const last = i === plan.moves.length - 1
          if (/side|hand/.test(dose))
            assert.equal(restAfter(plan, i, log(1)), 0)
          const end = restAfter(plan, i, log(total))
          assert.equal(end, last ? 0 : plan.rounds ? 60 : 90)
        })
})

test("the profile counts levels, sessions and the best of each test", () => {
  assert.equal(characterLevel(initial), 1)
  assert.equal(sessionsDone(initial), 0)
  assert.deepEqual(bestTests(initial), [])
  const entry = { level: 0, checked: [], note: "" }
  const data = {
    ...initial,
    level: { Strength: 8, Yoga: 2, Books: 1 },
    journal: [
      { ...entry, path: "Yoga" as const, branch: 0, date: key, done: true },
      { ...entry, path: "Yoga" as const, branch: 1, date: key, done: false },
    ],
    maxTests: [
      { level: 2, exercise: "Push-ups" as const, date: key, reps: 20 },
      { level: 5, exercise: "Push-ups" as const, date: key, reps: 15 },
      {
        level: 8,
        exercise: "Dumbbell squat" as const,
        date: key,
        reps: 5,
        kg: 20,
        practice: true,
      },
    ],
  }
  assert.equal(characterLevel(data), 12)
  assert.equal(sessionsDone(data), 1)
  assert.deepEqual(
    bestTests(data).map((t) => [t.exercise, t.kg, t.reps]),
    [
      ["Push-ups", undefined, 20],
      ["Dumbbell squat", 20, 5],
    ]
  )
})

test("the calendar shows what was done on each day", () => {
  const entry = { level: 0, checked: [], note: "", done: true }
  let data = saveSession(initial, "Yoga", 0, "2026-12-28", entry)
  data = saveSession(data, "Strength", 2, "2026-12-28", entry)
  data = saveSession(data, "Strength", 1, "2026-12-30", {
    ...entry,
    done: false,
    checked: [0],
  })
  data = saveSession(data, "Books", 0, "2027-01-01", entry)
  const done = (month: number) =>
    monthDays(data, month).flatMap((d) =>
      d.sessions.map((s) => d.key + " " + s.path)
    )
  const december = 2026 * 12 + 11
  assert.deepEqual(done(december), ["2026-12-28 Yoga", "2026-12-28 Strength"])
  assert.deepEqual(done(december + 1), ["2027-01-01 Books"])
  assert.equal(monthDays(data, december).length, 31)
  assert.equal(monthDays(data, 2028 * 12 + 1).length, 29)
  assert.equal(firstMonth(data), december)
  assert.equal(firstMonth(initial), undefined)
})

test("progress is announced once, and undoing is silent", () => {
  const entry = { level: 0, checked: [], note: "", done: true }
  const kind = (a: typeof initial, b: typeof initial) => {
    const gain = gained(a, b)
    return gain && [gain.kind, gain.path, gain.level, gain.branch, gain.lit]
  }
  let data = saveSession(initial, "Yoga", 1, key, entry)
  assert.deepEqual(kind(initial, data), ["session", "Yoga", 0, 1, true])
  assert.equal(kind(data, initial), undefined)
  assert.equal(kind(data, { ...data, strengthMode: "Monk" }), undefined)
  const again = saveSession(data, "Yoga", 1, "2026-12-30", entry)
  assert.deepEqual(kind(data, again), ["session", "Yoga", 0, 1, false])
  for (const n of [0, 2]) data = saveSession(data, "Yoga", n, key, entry)
  const next = advanceLevel(data, "Yoga", key)
  assert.deepEqual(kind(data, next), ["level", "Yoga", 1, 0, true])
  // Finishing a book also logs a session. The book is the news.
  const read = advanceLevel(data, "Books", key, 2)
  assert.deepEqual(kind(data, read), ["book", "Books", 2, 2, true])
})

test("a day with a finished session gets a journal page and its quote", () => {
  assert.notEqual(quoteOf("2027-01-01"), quoteOf("2027-01-02"))
  assert.equal(quoteOf("2027-01-01"), quoteOf("2027-02-01"))
  let data = saveSession(initial, "Yoga", 0, "2027-01-02", log)
  data = saveSession(data, "Strength", 0, "2027-01-01", log)
  data = saveSession(data, "Strength", 1, "2027-01-02", log)
  data = saveSession(data, "Strength", 2, "2027-01-03", { ...log, done: false })
  assert.deepEqual(doneDays(data), ["2027-01-01", "2027-01-02"])
  // Quotes kept by a test version are dropped, or the server refuses the save.
  assert.ok(!("pages" in normalizeProgress({ ...data, pages: [] } as Progress)))
  assert.equal(journalYear("2026-12-31"), 2027)
  assert.equal(journalYear("2028-02-01"), 2028)
})

test("changes made offline are sent, or the person is asked", () => {
  const account = { id: "a", email: "a@example.com", name: "A" }
  const saved = { account, revision: 4, progress: initial }
  const copy = copyOf(saved)
  assert.equal(copy.unsent, false)
  assert.equal(reconcile(null, saved), "take")
  assert.equal(reconcile(copy, { ...saved, revision: 9 }), "take")
  const mine = { ...copy, unsent: true }
  assert.equal(reconcile(mine, saved), "send")
  assert.equal(reconcile(mine, { ...saved, revision: 5 }), "ask")
  // Another account's waiting changes never reach this one.
  const other = { ...saved, account: { ...account, id: "b" } }
  assert.equal(reconcile(mine, other), "take")
})

test("a device copy is only read back for its own account", () => {
  const account = { id: "a", email: "a@example.com", name: "A" }
  const progress = saveSession(initial, "Yoga", 1, key, log)
  const copy = { account, revision: 2, progress, unsent: true }
  const store = new Map([[copyKey("a"), JSON.stringify(copy)]])
  const storage = { getItem: (k: string) => store.get(k) ?? null }
  assert.deepEqual(readCopy(storage, "a"), copy)
  assert.equal(readCopy(storage, "1"), null)
  assert.equal(readCopy(storage, null), null)
  store.set(copyKey("b"), JSON.stringify(copy))
  assert.equal(readCopy(storage, "b"), null)
  store.set(copyKey("a"), "broken")
  assert.equal(readCopy(storage, "a"), null)
})

test("two versions are told apart by what only one of them has", () => {
  const yoga = saveSession(initial, "Yoga", 0, key, log)
  const both = saveSession(yoga, "Yoga", 1, key, log)
  assert.match(
    summary(both, yoga),
    /^Level 1, 2 sessions\. Only here: .+ on Dec 28\.$/
  )
  assert.equal(summary(yoga, both), "Level 1, 1 session.")
})
