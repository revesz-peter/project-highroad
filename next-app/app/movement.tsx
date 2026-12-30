import type { StrengthMode } from "./plans"
import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"

function DirectionCues({ count }: { count: number }) {
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState("")
  useEffect(() => {
    if (step === 0 || step > count) return
    const id = setTimeout(
      () => {
        if (document.hidden) {
          setStep(0)
          return
        }
        if (step < count)
          setDirection(Math.random() < 0.5 ? "← Left" : "Right →")
        setStep(step + 1)
      },
      step === 1 ? 4000 : 5500
    )
    return () => clearTimeout(id)
  }, [count, step])
  const active = step > 0 && step <= count
  return (
    <div className="direction">
      <strong aria-live="polite">
        {step === 0
          ? count - 1 + " cues"
          : step === 1
            ? "Get ready"
            : step > count
              ? "Rest"
              : direction + " · " + (step - 1)}
      </strong>
      <button className="link" onClick={() => setStep(active ? 0 : 1)}>
        {active ? "Stop" : "Start cues"}
      </button>
    </div>
  )
}

export function Movement({
  level,
  name,
  guided = false,
}: {
  level: number
  name: string
  guided?: boolean
}) {
  const tier = Math.floor(level / 3)
  const agility = name !== "Pull"
  const [visible, setVisible] = useState(guided)
  const rounds = tier < 2 ? 2 : 3
  return (
    <details
      className="guidance prep"
      open={guided || undefined}
      name={guided ? undefined : "exercise"}
      onToggle={(e) => setVisible(e.currentTarget.open)}
    >
      <summary>
        Warm-up <span>{agility && level >= 6 ? 12 : 10} min</span>
        <ChevronDown size={16} />
      </summary>
      <p>
        March for 5 minutes. Do 5 easy squats, 5 hip hinges and 5 shoulder
        circles each way.
      </p>
      {agility ? (
        <>
          <p>
            On a clear, dry floor, take two short steps left, stop and return to
            center. Repeat to the right. Keep knees soft and feet apart.
          </p>
          <p>
            {tier === 0
              ? "Walk through two rounds each way. Hold each stop for two seconds."
              : tier === 1
                ? "Try two rounds each way at a light shuffle. Pause after each return."
                : "Set your screen at eye level. Move on each cue and return to center. Walk if you need more time. Do " +
                  rounds +
                  " rounds with a minute of rest. End early if your steps get noisy or unstable."}
          </p>
          {tier >= 2 && visible && <DirectionCues count={tier >= 4 ? 7 : 5} />}
        </>
      ) : (
        <p>
          With hands on a wall, gently move one knee toward the wall over your
          middle toes. Keep that heel down. Ease back and repeat five times per
          side. Then do five easy rows per side with a light weight.
        </p>
      )}
      <p>
        Rest until fresh and rehearse the first exercise with easy resistance.
      </p>
    </details>
  )
}

export function Finish({
  name,
  level,
  mode,
  guided = false,
}: {
  guided?: boolean
  name: string
  level: number
  mode: StrengthMode
}) {
  const carry =
    (mode === "Mixed" || mode === "Monk") &&
    (name === "Pull" || name === "Legs & core")
  return (
    <details
      className="guidance finish"
      open={guided || undefined}
      name={guided ? undefined : "exercise"}
    >
      <summary>
        Cool-down <span>5 min</span>
        <ChevronDown size={16} />
      </summary>
      {carry && (
        <>
          <p>
            Optional suitcase carry ·{" "}
            {level < 3
              ? "1 × 15"
              : level < 9
                ? "2 × 15"
                : level < 15
                  ? "2 × 20"
                  : "2 × 25"}{" "}
            seconds per hand. Start light on a clear path. Stand with the bell
            by your side and walk slowly, shoulders level. Put it down with a
            hip hinge before changing hands. Rest a minute between rounds. Skip
            if your grip is tired.
          </p>
        </>
      )}
      <p>
        Walk for 4 minutes. Face a wall, hands supported. Step one foot back,
        heel down and knee straight. Lean forward gently for 30 seconds, then
        switch legs.
      </p>
    </details>
  )
}
