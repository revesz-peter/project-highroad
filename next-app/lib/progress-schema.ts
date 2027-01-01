import { z } from "zod"
import {
  lifts,
  type Lift,
  type Path,
  levels,
  paths,
  strengthModes,
} from "../app/plans"
import { groupStart, testExercises, validTest } from "../app/planner"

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
const session = z.strictObject({
  ...entry.shape,
  path: z.enum(paths),
  branch: z.number().int().min(0).max(2),
  date: z.iso.date(),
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
const shared = {
  level: z.strictObject({ Strength: rank, Yoga: rank, Books: rank }),
  strengthMode: mode.optional(),
  maxTests: z
    .array(test)
    .max(levels.Strength.length / 3)
    .optional(),
  read: z.array(rank).max(levels.Books.length),
  finished: z.boolean(),
}
type Shared = z.infer<z.ZodObject<typeof shared>>
function consistent(data: Shared) {
  const tests = data.maxTests ?? []
  const count = data.read.length
  return (
    new Set(tests.map((t) => t.level)).size === tests.length &&
    tests.every((t) => t.level <= data.level.Strength) &&
    new Set(data.read).size === count &&
    data.finished === (count === levels.Books.length) &&
    data.level.Books === Math.min(count, levels.Books.length - 1) &&
    data.read.every((i) => groupStart(i) <= groupStart(count - 1))
  )
}
function reached(data: Shared, path: Path, level: number) {
  return path === "Books"
    ? groupStart(level) <= groupStart(data.level.Books)
    : level <= data.level[path]
}
const progress = z
  .strictObject({ ...shared, journal: z.array(session) })
  .refine(
    (data) =>
      consistent(data) &&
      data.journal.every(
        (s) =>
          reached(data, s.path, s.level) &&
          (s.path !== "Books" || s.branch === s.level % 3)
      )
  )
// A tab opened before the journal still saves dated weeks. They are converted
// the next time they load.
const weekly = z
  .strictObject({
    ...shared,
    schedule: order,
    weeks: z.record(z.iso.date(), week),
  })
  .refine(
    (data) =>
      consistent(data) &&
      Object.values(data.weeks).every((w) =>
        Object.entries(w.entries).every(([slot, e]) =>
          reached(data, w.order[+slot], e.level)
        )
      )
  )
export const progressSchema = z.union([progress, weekly])
export const updateSchema = z.strictObject({
  account: z.uuid(),
  revision: z.number().int().nonnegative(),
  progress: progressSchema,
})
