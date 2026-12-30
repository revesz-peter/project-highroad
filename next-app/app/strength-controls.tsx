import { useEffect, useRef, useState } from "react"
import { Bell, BellOff, ChevronDown, Timer, X, Orbit } from "lucide-react"
import { sessionTime } from "./timing"
import { armChime, restOver, setSound, soundOn } from "./workout-aids"
import { BellPath } from "./bell-path"
import { Demo } from "./demo"
import {
  handlingDrills,
  difficulty,
  type Routine,
  type Handling,
  strengthModes,
  type StrengthMode,
} from "./plans"

const paths: Record<StrengthMode, string> = {
  Kettlebell:
    "M9 10 7.5 6.5Q6 2 12 2T16.5 6.5L15 10 M9 10Q12 9 15 10C21 11 22 18 17 21H7C2 18 3 11 9 10Z M7.5 15Q8 13 10 13",
  Dumbbell:
    "M2 10V14 M5 7V17 M8 5V19 M8 11H16 M8 13H16 M16 5V19 M19 7V17 M22 10V14",
  Mixed:
    "M2 8H22 M3 6V10 M6 4V12 M18 4V12 M21 6V10 M10 15C7 9 17 9 14 15 M9 15H15C18 16 18 20 15 22H9C6 20 6 16 9 15Z",
  Monk: "M12 2C16 2 16 7 12 7C8 7 8 2 12 2Z M5 12L8 9H16L19 12 M12 9V15 M2 21H5L7 15H17L19 21H22 M2 10L5 12 M19 12L22 10",
}
export function StrengthPicker({
  mode,
  select,
}: {
  mode: StrengthMode
  select: (m: StrengthMode) => void
}) {
  return (
    <div className="equipment" role="group" aria-label="Strength program">
      {strengthModes.map((m) => (
        <button key={m} aria-pressed={mode === m} onClick={() => select(m)}>
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d={paths[m]} />
          </svg>
          {m}
        </button>
      ))}
    </div>
  )
}

export function Ladder({ rungs, sides }: { rungs: number[]; sides: boolean }) {
  return (
    <div className="ladder">
      <span aria-hidden>
        {rungs.map((n) => (
          <b key={n}>{n}</b>
        ))}
      </span>
      <p>
        One ladder is {rungs.join(", then ")} reps{sides ? " per arm" : ""}.{" "}
        {sides ? "Do both arms before resting. " : ""}Rest 60–90 seconds between
        rungs and 2–3 minutes between ladders. Restart at {rungs[0]} after each
        ladder. Keep two reps in reserve.
      </p>
    </div>
  )
}

// Remount with a new key when `end` changes.
export function RestClock({
  circuit,
  end,
  setEnd,
}: {
  circuit: boolean
  end: number
  setEnd: (time: number) => void
}) {
  const [left, setLeft] = useState(() =>
    Math.max(0, Math.ceil((end - Date.now()) / 1000))
  )
  const [sound, setSoundState] = useState(soundOn)
  useEffect(() => {
    if (end <= Date.now()) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds) return
      clearInterval(id)
      // Stay quiet when the phone wakes long after the rest ended.
      if (Date.now() - end < 5000) restOver()
    }, 250)
    return () => clearInterval(id)
  }, [end])
  return (
    <div className="rest-clock">
      <span>
        <Timer size={15} /> Rest
      </span>
      {end ? (
        <>
          <strong role="timer">
            {left
              ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
              : "Ready"}
          </strong>
          <button
            onClick={() => setEnd(0)}
            aria-label={left ? "Stop rest timer" : "Reset rest timer"}
          >
            <X size={17} />
          </button>
        </>
      ) : (
        (circuit ? [30, 60, 120, 180] : [60, 90, 120, 180]).map((n) => (
          <button
            key={n}
            aria-label={"Rest " + n + " seconds"}
            onClick={() => {
              armChime()
              setEnd(Date.now() + n * 1000)
            }}
          >
            {n < 120 ? n + "s" : n / 60 + "m"}
          </button>
        ))
      )}
      <button
        aria-label="Sound when rest ends"
        aria-pressed={sound}
        onClick={() => {
          setSound(!sound)
          setSoundState(!sound)
          if (!sound) armChime()
        }}
      >
        {sound ? <Bell size={16} /> : <BellOff size={16} />}
      </button>
    </div>
  )
}
export function SessionHeading({
  plan,
  level,
  mode,
}: {
  plan: Routine
  level: number
  mode: StrengthMode
}) {
  const time = sessionTime(plan, level)
  const ref = useRef<HTMLDialogElement>(null)
  const phases = [
    ["Warm-up", time.warm],
    ...(time.skill ? [["Bell practice", time.skill]] : []),
    ["Training", time.main],
    ["Cool-down", time.cool],
  ]
  return (
    <>
      <button
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={
          "Estimated time " + time.total + " minutes · Session breakdown"
        }
      >
        <Timer size={15} />≈ {time.total} min
      </button>
      <dialog
        ref={ref}
        aria-label="Session breakdown"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close()
        }}
      >
        <div className="sheet time-guide">
          <button
            className="dismiss"
            aria-label="Close session breakdown"
            onClick={() => ref.current?.close()}
          >
            <X size={18} />
          </button>
          <h3>
            {plan.name} · {difficulty(level)}
          </h3>
          <dl>
            {phases.map(([label, mins]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{mins} min</dd>
              </div>
            ))}
          </dl>
          <p>
            Training includes about {time.rest} minutes of rest and transitions.{" "}
            {plan.rounds
              ? "Rest one minute between exercises and two between rounds."
              : (plan.ladder
                  ? "Allow one minute between rungs and two between ladders."
                  : "Allow 90–120 seconds between sets.") +
                " Rest 90 seconds when changing exercises."}{" "}
            Take extra recovery as needed. If time runs short, skip the last
            accessory and keep the cool-down.
          </p>
          <p>
            Read sets × reps from left to right. Keep two good reps in reserve.
            When all three days feel easy, add a little weight or advance a
            level. Stop for pain.
          </p>
          {mode === "Kettlebell" && (
            <p>
              Use a bell you can control on your weaker side. Go lighter for
              passes and overhead lifts. Practice deadlifts until you know the
              swing.
            </p>
          )}
          {mode === "Monk" && (
            <p>Breathe through the stance and stand up before balance fades.</p>
          )}
        </div>
      </dialog>
    </>
  )
}

export function BellPractice({
  skill,
  guided = false,
}: {
  skill: Handling
  guided?: boolean
}) {
  const { drill, sets, reps } = skill
  const { name, cue } = handlingDrills[drill]
  return (
    <details
      open={guided || undefined}
      name={guided ? undefined : "exercise"}
      className="bell-practice"
    >
      <summary>
        <Orbit className="watch" size={16} />
        {name}
        <span>
          {sets} × {reps}
          {drill === "eight" ? " eights" : " each way"}
        </span>
        <ChevronDown size={16} />
      </summary>
      <p>{cue}</p>
      {drill === "eight" ? (
        <Demo guide={{ drill: "eight" }} name={name} />
      ) : (
        <BellPath halo={drill === "halo"} />
      )}
      <p>
        Use 90 seconds per set including rest. Clear the space and dry your
        hands. Try it without weight first.
      </p>
    </details>
  )
}
