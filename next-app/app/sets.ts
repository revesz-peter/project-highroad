import {
  type Lift,
  type Routine,
  type StrengthMode,
  lifts,
  programs,
} from "./plans"
import { type Entry, type Progress, slots, branchesDone } from "./planner"

export type LoggedSet = { reps: number; kg?: number; side?: "Left" | "Right" }
export type TrainingLog = {
  sets: Partial<Record<Lift, LoggedSet[]>>
  active?: Lift
  updated: number
  restUntil?: number
}

export function prescription(plan: Routine, index: number) {
  const [, dose, , demo] = plan.moves[index]
  if (!("lift" in demo)) throw Error("Set logging requires a strength movement")
  const parts = dose.split(" × ")
  const rounds = plan.rounds ?? Number(parts[0])
  const ladder = index === 0 ? plan.ladder : undefined
  const sequence = ladder ?? [parseInt(parts.at(-1)!, 10)]
  const paired = dose.includes("/ side") || dose.includes("/ hand")
  const targets = Array.from({ length: rounds }, () => sequence).flat()
  const unit = dose.includes("sec")
    ? "sec"
    : dose.includes("steps")
      ? "steps"
      : "reps"
  return { lift: demo.lift, paired, targets, unit, ladder }
}

export function loadLabel(lift: Lift) {
  if (lift === "vest" || lift === "vestSquat") return "Vest kg"
  const name = lifts[lift][0].toLowerCase()
  if (name.includes("dumbbell"))
    return lift === "row" || lift === "dcase" ? "kg" : "kg each"
  if (name.includes("kettlebell")) return "Bell kg"
  return null
}

export function setTarget(plan: Routine, index: number, sets: LoggedSet[]) {
  const { paired, targets, unit, ladder, lift } = prescription(plan, index)
  const n = paired ? Math.floor(sets.length / 2) : sets.length
  const first = sets[0]?.side ?? "Left"
  const side = paired
    ? sets.length % 2
      ? first === "Left"
        ? "Right"
        : "Left"
      : first
    : undefined
  const position = ladder
    ? "Ladder " +
      (1 + Math.floor(n / ladder.length)) +
      " · Rung " +
      (1 + (n % ladder.length))
    : (plan.rounds ? "Round " : "Set ") + (n + 1) + " / " + targets.length
  return {
    unit,
    side,
    lift,
    position,
    reps: targets[n],
    total: targets.length * (paired ? 2 : 1),
  }
}

// Seconds of rest once this set is logged. None between sides, or at the end.
export function restAfter(plan: Routine, index: number, sets: LoggedSet[]) {
  const { paired, ladder } = prescription(plan, index)
  if (paired && sets.length % 2) return 0
  const n = paired ? sets.length / 2 : sets.length
  const finished = sets.length >= setTarget(plan, index, sets).total
  const final = index === plan.moves.length - 1
  if (finished && final) return 0
  if (plan.rounds) return final ? 120 : 60
  if (finished) return 90
  if (ladder) return n % ladder.length ? 60 : 120
  return 90
}

export function updateSets(
  entry: Entry,
  mode: StrengthMode,
  plan: Routine,
  index: number,
  records: LoggedSet[],
  updated: number
): Entry {
  const { total, lift } = setTarget(plan, index, records)
  const log = entry.training?.[mode]
  if (entry.done || records.length > total) return entry
  const checked = entry.checked.filter((n) => n !== index)
  if (records.length === total) checked.push(index)
  const { restUntil, ...rest } = log ?? {}
  void restUntil
  const added = records.length > (log?.sets[lift]?.length ?? 0)
  const seconds = added ? restAfter(plan, index, records) : 0
  return {
    ...entry,
    checked,
    training: {
      ...entry.training,
      [mode]: {
        ...rest,
        ...(seconds ? { restUntil: updated + seconds * 1000 } : {}),
        updated,
        active: lift,
        sets: { ...log?.sets, [lift]: records },
      },
    },
  }
}

export function previousSets(
  data: Progress,
  key: string,
  slot: number,
  mode: StrengthMode,
  lift: Lift
) {
  for (const date of Object.keys(data.weeks).sort().reverse()) {
    if (date > key) continue
    const week = data.weeks[date]
    for (const i of slots(week, "Strength").reverse()) {
      if (date === key && i >= slot) continue
      const entry = week.entries[i]
      const records = entry?.training?.[mode]?.sets[lift]
      if (entry?.done && entry.mode === mode && records?.length) return records
    }
  }
}

// The date can be in an earlier week. Only offer work on a still-open branch.
export function resumeStrength(data: Progress) {
  const level = data.level.Strength
  const mode = data.strengthMode ?? "Kettlebell"
  const done = branchesDone(data, "Strength", level)
  let latest:
    { date: string; slot: number; name: string; updated: number } | undefined
  for (const [date, week] of Object.entries(data.weeks)) {
    slots(week, "Strength").forEach((slot, i) => {
      const entry = week.entries[slot]
      const log = entry?.training?.[mode]
      if (
        !log ||
        entry.done ||
        entry.level !== level ||
        done[i] ||
        log.updated <= (latest?.updated ?? 0)
      )
        return
      if (!Object.values(log.sets).some((records) => records.length)) return
      latest = {
        date,
        slot,
        name: programs[mode][level].sessions[i].name,
        updated: log.updated,
      }
    })
  }
  return latest
}

// Represents effort on the approach to a branch star. Only a confirmed
// session lights the second half of a path and counts toward advancement.
export function approach(plan: Routine, entry: Entry, mode: StrengthMode) {
  const count = plan.moves.length + Number(!!plan.handling)
  let work = Number(
    !!plan.handling && entry.checked.includes(plan.moves.length)
  )
  for (const [index, [, , , guide]] of plan.moves.entries()) {
    if (entry.checked.includes(index)) work++
    else if ("lift" in guide) {
      const recorded = entry.training?.[mode]?.sets[guide.lift]?.length ?? 0
      if (recorded)
        work += Math.min(1, recorded / setTarget(plan, index, []).total)
    }
  }
  return work / count
}
