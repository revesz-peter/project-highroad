import { z } from "zod"
import { lifts, type Lift, levels, paths, strengthModes } from "../app/plans"
import { groupStart, slots, testExercises, validTest } from "../app/planner"

const rank = z
  .number()
  .int()
  .min(0)
  .max(levels.Strength.length - 1)
const order = z
  .array(z.enum(paths))
  .length(7)
  .refine((items) =>
    paths.every(
      (p) => items.filter((s) => s === p).length === (p === "Books" ? 1 : 3)
    )
  )
const mode = z.enum(strengthModes)
const checks = z.array(z.number().int().min(0).max(31)).max(32)
const lift = z.enum(Object.keys(lifts) as [Lift, ...Lift[]])
const timestamp = z.number().int().nonnegative().max(8640000000000000)
const training = z.strictObject({
  active: lift.optional(),
  updated: timestamp,
  restUntil: timestamp.optional(),
  sets: z.partialRecord(
    lift,
    z
      .array(
        z.strictObject({
          reps: z.number().int().min(1).max(999),
          kg: z.number().positive().max(500).optional(),
          side: z.enum(["Left", "Right"]).optional(),
        })
      )
      .max(32)
  ),
})
const entry = z.strictObject({
  training: z.partialRecord(mode, training).optional(),
  mode: mode.optional(),
  bellVersion: z.literal(2).optional(),
  otherChecks: z.partialRecord(mode, checks).optional(),
  level: rank,
  done: z.boolean(),
  checked: checks,
  note: z.string().max(8000),
})
const week = z.strictObject({
  order,
  entries: z.record(z.string().regex(/^[0-6]$/), entry),
})
const test = z
  .strictObject({
    level: rank,
    date: z.iso.date(),
    reps: z.number(),
    kg: z.number().optional(),
    exercise: z.enum(testExercises),
    practice: z.boolean().optional(),
  })
  .refine(validTest)
const progress = z
  .strictObject({
    level: z.strictObject({ Strength: rank, Yoga: rank, Books: rank }),
    schedule: order,
    strengthMode: mode.optional(),
    maxTests: z
      .array(test)
      .max(levels.Strength.length / 3)
      .optional(),
    read: z.array(rank).max(levels.Books.length),
    finished: z.boolean(),
    weeks: z.record(z.iso.date(), week),
  })
  .refine((data) => {
    const tests = data.maxTests ?? []
    if (
      new Set(tests.map((t) => t.level)).size !== tests.length ||
      tests.some((t) => t.level > data.level.Strength)
    )
      return false
    const count = data.read.length
    if (
      new Set(data.read).size !== count ||
      data.finished !== (count === levels.Books.length) ||
      data.level.Books !== Math.min(count, levels.Books.length - 1)
    )
      return false
    if (data.read.some((i) => groupStart(i) > groupStart(count - 1)))
      return false
    for (const w of Object.values(data.weeks)) {
      for (const path of paths) {
        for (const slot of slots(w, path)) {
          const e = w.entries[slot]
          if (
            e &&
            (path === "Books"
              ? groupStart(e.level) > groupStart(data.level.Books)
              : e.level > data.level[path])
          )
            return false
        }
      }
    }
    return true
  })
export const updateSchema = z.strictObject({
  account: z.uuid(),
  revision: z.number().int().nonnegative(),
  progress,
})
