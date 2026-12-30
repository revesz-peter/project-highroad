import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight, X, Check } from "lucide-react"
import { type Routine, type StrengthMode } from "./plans"
import { Movement, Finish } from "./movement"
import { useWakeLock } from "./workout-aids"
import { useSwipe } from "./use-swipe"
import { BellPractice, Ladder } from "./strength-controls"

type Props = {
  plan: Routine
  level: number
  strength: boolean
  mode: StrengthMode
  checked: number[]
  start: number | null
  exercise: (i: number) => ReactNode
  rest: ReactNode
  mark: (i: number) => void
  close: () => void
  complete: () => void
}

export function GuidedSession({
  plan,
  mode,
  strength,
  level,
  checked,
  start,
  exercise,
  rest,
  mark,
  close,
  complete,
}: Props) {
  useWakeLock()
  const count = plan.moves.length
  const rounds = plan.rounds ?? 1
  const intro = Number(strength) + Number(!!plan.handling)
  const total = intro + count * rounds + Number(strength)
  const [step, setStep] = useState(() => {
    if (
      start !== null &&
      start >= 0 &&
      start < count &&
      !checked.includes(start) &&
      rounds === 1
    )
      return intro + start
    if (checked.length && rounds === 1) {
      if (plan.handling && !checked.includes(count)) return 1
      const next = plan.moves.findIndex((_, i) => !checked.includes(i))
      if (next >= 0) return intro + next
      return total - 1
    }
    return 0
  })
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  // Swiping turns the page. It never checks an exercise off.
  const swipe = useSwipe((n) =>
    setStep((s) => Math.min(total - 1, Math.max(0, s + n)))
  )
  const last = step === total - 1
  const warm = step === 0 && strength
  const cool = last && strength
  const handling = step === 1 && plan.handling
  const index = warm || cool ? -1 : handling ? count : (step - intro) % count
  const round = handling ? 1 : Math.floor((step - intro) / count) + 1
  const current = plan.moves[index]
  const canCheck = index >= 0 && !checked.includes(index) && round === rounds
  const pending = Array.from(
    { length: count + Number(!!plan.handling) },
    (_, i) => i
  ).filter((i) => !checked.includes(i) && i !== index)
  const label = last
    ? strength
      ? "Finish workout"
      : "Finish practice"
    : canCheck
      ? "Done & next"
      : "Next"
  function forward() {
    if (last) {
      // Finishing checks everything, so swiping through still counts.
      complete()
      close()
      return
    }
    if (canCheck) mark(index)
    setStep(step + 1)
  }
  return (
    <dialog
      className="guided"
      ref={modal}
      aria-label="Guided session"
      onCancel={close}
    >
      <div className="guided-shell" {...swipe}>
        <header>
          <span>
            {plan.name} · Level {level + 1}
          </span>
          <span>
            {step + 1} / {total}
          </span>
          <button aria-label="Return to exercise list" onClick={close}>
            <X size={20} />
          </button>
        </header>
        <div className="guided-progress" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i <= step ? "visited" : ""} />
          ))}
        </div>
        <div className="guided-content" key={step}>
          {warm && <Movement name={plan.name} level={level} guided />}
          {handling && <BellPractice skill={handling} guided />}
          {current && (
            <>
              <h2>{current[0]}</h2>
              <div className="guided-dose">
                {rounds > 1 ? "Round " + round + " of " + rounds + " · " : ""}
                {current[1]}
              </div>
              {index === 0 && plan.ladder && (
                <Ladder rungs={plan.ladder} sides={mode === "Kettlebell"} />
              )}
              {exercise(index)}
            </>
          )}
          {cool && <Finish name={plan.name} level={level} mode={mode} guided />}
          {(warm || (!strength && step === 0)) && <p>{plan.guide}</p>}
          {last && pending.length > 0 && (
            <p>
              {pending.length} not checked yet. Finishing marks them done.{" "}
              <button className="link" onClick={close}>
                Review the list
              </button>
            </p>
          )}
        </div>
        {strength && !warm && !cool && rest}
        <nav aria-label="Exercise navigation">
          <button
            aria-label="Previous movement"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            <ChevronLeft />
          </button>
          <button onClick={forward}>
            {(canCheck || last) && <Check size={18} />} {label}
            {!canCheck && !last && <ChevronRight size={18} aria-hidden />}
          </button>
          {canCheck && !last && (
            <button
              aria-label="Skip without checking"
              onClick={() => setStep(step + 1)}
            >
              Skip
            </button>
          )}
        </nav>
      </div>
    </dialog>
  )
}
