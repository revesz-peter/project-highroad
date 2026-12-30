import type { Lift, Routine } from "./plans"

// Planning assumptions, not a prescribed tempo. Single-side work includes
// both sides and time to park the bell, switch grip and set up again.
const secondsPerRep: Partial<Record<Lift, number>> = {
  swing: 2,
  deadSwing: 6,
  clean: 6,
  cleanSquat: 9,
  cleanLunge: 10,
  cleanPress: 9,
  squatPress: 6,
  suitcaseStep: 7,
  march: 1.5,
  twist: 2,
}

export function sessionTime(plan: Routine, level: number) {
  const warm = plan.name !== "Pull" && level >= 6 ? 12 : 10
  // Each skill set starts a 90-second window, including reset and rest.
  const skill = (plan.handling?.sets ?? 0) * 1.5
  const cool = 5
  const rounds = plan.rounds ?? 1
  let work = 0
  let rest = (rounds - 1) * 120
  for (const [i, [, dose, , demo]] of plan.moves.entries()) {
    if (!("lift" in demo))
      throw Error("Session timing requires strength exercises")
    const id = demo.lift
    const both = dose.includes("/ side") || dose.includes("/ hand")
    const ladder = i === 0 ? plan.ladder : undefined
    const sets = plan.rounds ? 1 : Number(dose.split(" × ")[0])
    const reps = ladder
      ? ladder.reduce((a, b) => a + b, 0)
      : parseInt(dose.split(" × ").at(-1)!, 10)
    if (!Number.isInteger(sets) || !Number.isInteger(reps))
      throw Error("Unknown exercise dose " + dose)
    const seconds = dose.includes("sec") ? 1 : (secondsPerRep[id] ?? 4)
    const change = both ? (ladder?.length ?? 1) * 10 : 0
    work += rounds * sets * (reps * seconds * (both ? 2 : 1) + change)
    if (ladder) rest += sets * (ladder.length - 1) * 60
    const interval = i === 0 && id !== "swing" && id !== "deadSwing" ? 120 : 90
    rest += (sets - 1) * interval
    if (i > 0) rest += rounds * (plan.rounds ? 60 : 90)
  }
  const main = Math.ceil((work + rest) / 60)
  return {
    warm,
    skill,
    main,
    cool,
    rest: Math.round(rest / 60),
    total: Math.ceil(warm + skill + main + cool),
  }
}
