import { useEffect, useState } from "react"
import { ChevronDown, Timer, X, Orbit, ExternalLink } from "lucide-react"
import { sessionTime } from "./timing"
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

export function RestClock({ circuit }: { circuit: boolean }) {
  const [end, setEnd] = useState(0)
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (!end) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(seconds)
      if (!seconds) clearInterval(id)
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
            onClick={() => {
              setEnd(0)
              setLeft(0)
            }}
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
              setLeft(n)
              setEnd(Date.now() + n * 1000)
            }}
          >
            {n < 120 ? n + "s" : n / 60 + "m"}
          </button>
        ))
      )}
    </div>
  )
}
export function StrengthGuide({ mode }: { mode: StrengthMode }) {
  return (
    <details className="guidance">
      <summary>
        Rest & progression
        <ChevronDown size={16} />
      </summary>
      <p>
        Read sets × reps from left to right. Work down the list. Rest 1–2
        minutes between ordinary sets, 2–3 for demanding lifts. Take more time
        if needed.
      </p>
      <p>
        Leave two clean reps in reserve. When all three days feel comfortable,
        increase the load slightly or advance one level. Change one thing at a
        time. Stop if anything hurts.
      </p>
      {mode === "Monk" && (
        <p>
          This routine pairs a traditional horse stance with modern bodyweight
          and kettlebell work. Keep breathing during holds and rise early if you
          lose balance.
        </p>
      )}
      {mode === "Kettlebell" && (
        <p>
          Use a bell you can control on the weaker side. A weight suitable for
          deadlifts may be too heavy for presses. Practice the hinge with
          deadlifts until you have learned the swing.
        </p>
      )}
      <a
        href="https://pubmed.ncbi.nlm.nih.gov/41843416/"
        target="_blank"
        rel="noreferrer"
      >
        ACSM strength guidance ↗
      </a>
    </details>
  )
}

export function SessionHeading({
  plan,
  level,
}: {
  plan: Routine
  level: number
}) {
  const time = sessionTime(plan, level)
  const [open, setOpen] = useState(false)
  const phases = [
    ["Warm-up", time.warm],
    ...(time.skill ? [["Bell practice", time.skill]] : []),
    ["Training", time.main],
    ["Cool-down", time.cool],
  ]
  return (
    <>
      <div className="work-heading">
        <h3>
          {plan.name} <small className="difficulty">{difficulty(level)}</small>
        </h3>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={
            "Estimated time " + time.total + " minutes · Session breakdown"
          }
        >
          <Timer size={15} />≈ {time.total} min <ChevronDown size={15} />
        </button>
      </div>
      {open && (
        <div className="time-guide">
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
        </div>
      )}
    </>
  )
}

export function BellPractice({ skill }: { skill: Handling }) {
  const { drill, sets, reps } = skill
  const { name, cue, url } = handlingDrills[drill]
  return (
    <details name="exercise" className="bell-practice">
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
      {drill === "eight" && <Demo guide={{ drill: "eight" }} name={name} />}
      <p>
        Allow 90 seconds per set, including rest. Keep the bell light and your
        hands dry. Clear space around you. Rehearse empty-handed if the grip or
        path feels uncertain.
      </p>
      <a target="_blank" rel="noreferrer" href={url}>
        {name} demonstration <ExternalLink size={13} />
      </a>
    </details>
  )
}
