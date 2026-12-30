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
  weekday,
  characterLevel,
  sessionsDone,
  bestTests,
  branchesDone,
  firstSlot,
  earnedStars,
  unlocked,
  currentBook,
  dateKey,
  getWeek,
  readProgress,
  sessionAt,
  initial,
  monday,
  saveEntry,
  shift,
} from "../app/planner"
import { books, strength } from "../app/plans"

const key = "2026-12-28"
const log = { level: 0, checked: [0], done: true, note: "8 kg" }

test("a Monday-based week can span a year boundary", () => {
  const start = monday(new Date(2027, 0, 3))
  assert.equal(dateKey(start), key)
  assert.equal(dateKey(shift(start, 7)), "2027-01-04")
})
test("all 30 levels require three different branches, in any order", () => {
  for (const path of ["Strength", "Yoga"] as const) {
    const [a, b, c] = [4, 0, 2].map((n) => n + Number(path === "Yoga"))
    let data = initial
    assert.equal(levels[path].length, 30)
    for (let level = 0; level < 30; level++) {
      const start = shift(new Date(2026, 11, 28), level * 14)
      const k = dateKey(start),
        later = dateKey(shift(start, 7))
      const entry = { ...log, level }
      assert.equal(data.level[path], level)
      assert.equal(unlocked(data, path, level + 1), false)
      assert.equal(saveEntry(data, k, a, { ...entry, level: level + 1 }), data)
      assert.equal(earnedStars(data, path), level)
      data = saveEntry(data, k, a, entry)
      const checkpoint = path === "Strength" && (level + 1) % 3 === 0
      assert.equal(
        earnedStars(data, path),
        level + (checkpoint ? 1 / 4 : 1 / 3)
      )
      assert.equal(firstSlot(data, getWeek(data, k), path), b)
      data = saveEntry(data, later, a, entry)
      data = saveEntry(data, later, b, entry)
      assert.equal(advanceLevel(data, later, b), data)
      data = saveEntry(data, later, c, entry)
      assert.equal(advanceLevel(data, later, b, level + 1), data)
      assert.ok(branchesDone(data, path, level).every(Boolean))
      data = saveEntry(data, later, c, { ...entry, done: false })
      assert.equal(advanceLevel(data, later, c), data)
      data = saveEntry(data, later, c, entry)
      assert.equal(needsTest(data, path, level), checkpoint)
      if (checkpoint) {
        assert.equal(earnedStars(data, path), level + 0.75)
        assert.equal(advanceLevel(data, later, c), data)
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
      data = advanceLevel(data, later, c)
      assert.equal(data.weeks[k].entries[a], entry)
    }
    assert.equal(data.level[path], 29)
    assert.equal(data.level.Books, 0)
    assert.equal(earnedStars(data, path), 30)
  }
})
test("book sets allow choices but reject skips and duplicate finishes", () => {
  let data = advanceLevel(initial, key, 6, 2)
  assert.equal(currentBook(data), 0)
  assert.equal(advanceLevel(data, key, 6, 2), data)
  assert.equal(advanceLevel(data, key, 6, 3), data)
  data = advanceLevel(data, key, 6, 0)
  assert.equal(unlocked(data, "Books", 3), false)
  data = advanceLevel(data, key, 6, 1)
  assert.equal(unlocked(data, "Books", 3), true)
  assert.equal(currentBook(data), 3)
  assert.deepEqual(data.read, [2, 0, 1])
  assert.equal(data.weeks[key].entries[6].level, 2)
})
test("reading can span weeks, with one advancement per finished book", () => {
  const saved = saveEntry(initial, key, 6, { ...log, note: "Page 30" })
  assert.equal(saved.level.Books, 0)
  let data = advanceLevel(saved, "2027-01-04", 6)
  assert.equal(data.level.Books, 1)
  assert.equal(data.weeks[key].entries[6].note, "Page 30")
  assert.equal(data.weeks["2027-01-04"].entries[6].done, true)
  assert.equal(data.weeks["2027-01-04"].entries[6].level, 0)
  for (let i = 1; i < books.length; i++)
    data = advanceLevel(data, "2027-01-04", 6)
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
  const w = getWeek(initial, key)
  for (const path of ["Strength", "Yoga"] as const) {
    for (const [i, level] of levels[path].entries()) {
      const names = level.sessions.map((s) => s.name)
      assert.equal(new Set(names).size, 3)
      if (path === "Yoga")
        assert.deepEqual(names, ["Hatha", "Slow Vinyasa", "Yin & rest"])
      for (const [index, s] of level.sessions.entries()) {
        assert.equal(sessionAt(w, index * 2 + (path === "Yoga" ? 1 : 0), i), s)
        for (const move of s.moves) assert.ok(move.every(Boolean))
      }
    }
  }
})
test("old progress is carried over without profile fields or stale exercise checks", () => {
  const order = initial.schedule.map((p) => (p === "Books" ? "Reading" : p))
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
  assert.equal(restored.weeks[key].order[6], "Books")
  assert.equal(restored.weeks[key].entries[0].done, true)
  assert.deepEqual(restored.weeks[key].entries[0].checked, [])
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
    weeks: { [key]: { order: initial.schedule, entries: { 0: log, 1: log } } },
  }
  const migrated = readProgress({
    getItem: (k) => (k === "highroad.v2" ? JSON.stringify(saved) : null),
  })
  assert.deepEqual(migrated.level, { Strength: 1, Yoga: 2, Books: 10 })
  assert.equal(migrated.finished, false)
  assert.deepEqual(migrated.weeks[key].entries[1], { ...log, checked: [] })
  assert.deepEqual(migrated.weeks[key].entries[0], { ...log, checked: [] })
})

test("a completed v3 shelf continues at the first new set", () => {
  const restored = readProgress({
    getItem: (k) =>
      k === "highroad.v3"
        ? JSON.stringify({
            ...initial,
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

import { scheduledLevel } from "../app/planner"
test("an out-of-order reading choice follows the reader into the next week", () => {
  const saved = saveEntry(initial, key, 6, { ...log, level: 2 })
  assert.equal(currentBook(saved), 2)
  assert.equal(scheduledLevel(saved, getWeek(saved, "2027-01-04"), 6), 2)
  const next = advanceLevel(saved, key, 6)
  assert.deepEqual(next.read, [2])
  assert.equal(currentBook(next), 0)
  assert.equal(scheduledLevel(next, getWeek(next, key), 6), 2)
})
test("partial checks don't send a returning user to a superseded level", () => {
  let data = saveEntry(initial, key, 2, { ...log, done: false })
  const nextKey = "2027-01-04"
  for (const slot of [0, 2, 4]) data = saveEntry(data, nextKey, slot, log)
  const next = advanceLevel(data, nextKey, 4)
  assert.equal(scheduledLevel(next, getWeek(next, key), 2), 1)
  assert.equal(scheduledLevel(next, getWeek(next, nextKey), 2), 0)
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
        assert.equal(
          sessionAt(getWeek(initial, key), branch * 2, index, program),
          routine
        )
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
  let data = saveEntry(initial, key, 0, old)
  const kb = workoutEntry(old, 0, "Kettlebell")
  assert.deepEqual(kb.checked, [])
  data = saveEntry(data, key, 0, { ...kb, checked: [2] })
  const db = workoutEntry(data.weeks[key].entries[0], 0, "Dumbbell")
  assert.deepEqual(db.checked, [])
  data = saveEntry(data, key, 0, { ...db, checked: [1] })
  assert.deepEqual(
    workoutEntry(data.weeks[key].entries[0], 0, "Mixed").checked,
    [0]
  )
  const restored = workoutEntry(data.weeks[key].entries[0], 0, "Kettlebell")
  assert.deepEqual(restored.checked, [2])
  data = saveEntry(data, key, 0, { ...restored, done: true })
  assert.equal(
    sessionAt(data.weeks[key], 0, 0, "Dumbbell"),
    programs.Kettlebell[0].sessions[0]
  )
  assert.equal(earnedStars(data, "Strength"), 1 / 3)
  assert.equal(advanceLevel(data, key, 0), data)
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
    const progress = saveEntry({ ...initial, strengthMode }, key, 0, {
      ...log,
      mode: strengthMode,
      otherChecks: { Dumbbell: [2] },
    })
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
  for (const slot of [0, 2, 4])
    data = saveEntry(data, key, slot, { ...log, level: 2 })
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

import { originalBell } from "../app/plans"

test("saved kettlebell sessions retain the old routine and only matching partial checks carry over", () => {
  const level = 3
  const old = { ...log, mode: "Kettlebell" as const, checked: [0, 1, 2], level }
  const week = { order: initial.schedule, entries: { 2: old } }
  assert.equal(
    sessionAt(week, 2, level, "Dumbbell"),
    originalBell[level].sessions[1]
  )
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
  const data = saveEntry(
    { ...initial, level: { ...initial.level, Strength: level } },
    key,
    2,
    done
  )
  assert.equal(
    sessionAt(data.weeks[key], 2, level, "Dumbbell"),
    strength[level].sessions[1]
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
    for (const i of [0, 2, 4])
      data = saveEntry(data, key, i + Number(path === "Yoga"), {
        ...log,
        level: 2,
      })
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

import { normalizeProgress } from "../app/planner"
import {
  approach,
  loadLabel,
  setTarget,
  previousSets,
  resumeStrength,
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
  const data = saveEntry(initial, key, 2, entry)
  const restored = readProgress({
    getItem: () =>
      JSON.stringify(
        updateSchema.parse({ ...envelope, progress: data }).progress
      ),
  })
  assert.deepEqual(restored, data)
  assert.equal(firstSlot(restored, getWeek(restored, key), "Strength"), 2)
  assert.equal(resumeStrength(restored)?.name, "Pull")
  assert.equal(
    resumeStrength({ ...restored, strengthMode: "Dumbbell" }),
    undefined
  )
  const switched = workoutEntry(entry, 0, "Dumbbell")
  assert.deepEqual(
    workoutEntry(switched, 0, "Kettlebell").training,
    entry.training
  )
  assert.equal(
    previousSets(restored, "2027-01-04", 2, "Kettlebell", "kdead"),
    undefined
  )
  const done = saveEntry(restored, key, 2, { ...entry, done: true })
  assert.equal(resumeStrength(done), undefined)
  assert.deepEqual(
    previousSets(done, "2027-01-04", 2, "Kettlebell", "kdead"),
    records
  )
  assert.equal(previousSets(done, key, 0, "Kettlebell", "kdead"), undefined)
  for (const invalid of [
    { kg: -5, reps: 2 },
    { reps: 1.5 },
    { reps: 5, side: "Both" },
  ]) {
    const progress = saveEntry(initial, key, 2, {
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

test("today's session comes first", () => {
  const week = getWeek(initial, key)
  // Strength is Monday, Wednesday, Friday. Books is Sunday.
  assert.equal(firstSlot(initial, week, "Strength"), 0)
  assert.equal(firstSlot(initial, week, "Strength", 2), 2)
  // On another skill's day, catch up from the start.
  assert.equal(firstSlot(initial, week, "Strength", 3), 0)
  const data = saveEntry(initial, key, 2, {
    level: 0,
    checked: [],
    done: true,
    note: "",
  })
  assert.equal(firstSlot(data, getWeek(data, key), "Strength", 2), 0)
  assert.equal(weekday(new Date(2026, 11, 28)), 0)
  assert.equal(weekday(new Date(2027, 0, 3)), 6)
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
    weeks: {
      [key]: {
        order: initial.schedule,
        entries: { 0: { ...entry, done: true }, 2: { ...entry, done: false } },
      },
    },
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
