import type { StrengthMode } from "./plans"
import { useEffect, useState } from "react"
import { ChevronDown, ExternalLink } from "lucide-react"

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

export function Movement({ level, name }: { level: number; name: string }) {
  const tier = Math.floor(level / 3)
  const agility = name !== "Pull"
  const [visible, setVisible] = useState(false)
  const rounds = tier < 2 ? 2 : 3
  return (
    <details
      className="guidance prep"
      onToggle={(e) => setVisible(e.currentTarget.open)}
    >
      <summary>
        {agility ? "Warm-up & footwork" : "Warm-up & mobility"}
        <ChevronDown size={16} />
      </summary>
      <p>
        Walk or march for five minutes. Do five easy squats, five unloaded hip
        hinges and five shoulder circles each way. Use a comfortable range.
      </p>
      {agility ? (
        <>
          <p>
            Clear a dry, level lane. Keep the lane clear of weights. With knees
            soft and feet apart, take two short steps to one side, stop in
            balance and return to center. Keep your feet from crossing. Repeat
            to the other side.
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
          <a
            href="https://www.acefitness.org/resources/everyone/exercise-library/181/lateral-shuffles/"
            target="_blank"
            rel="noreferrer"
          >
            Lateral shuffle demonstration <ExternalLink size={12} />
          </a>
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
}: {
  name: string
  level: number
  mode: StrengthMode
}) {
  const carry =
    (mode === "Mixed" || mode === "Monk") &&
    (name === "Pull" || name === "Legs & core")
  return (
    <details className="guidance">
      <summary>
        {carry ? "Optional carry & cool-down" : "Cool-down"}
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
          <a
            href="https://www.acefitness.org/resources/everyone/exercise-library/389/suitcase-carry/"
            target="_blank"
            rel="noreferrer"
          >
            Suitcase carry demonstration <ExternalLink size={12} />
          </a>
        </>
      )}
      <p>
        Walk easily for four minutes. Then with hands on a wall, step one foot
        back. Keep the rear heel down and knee straight. Ease forward until you
        feel a gentle calf stretch. Hold for 20–30 seconds per side. Breathe
        freely and avoid bouncing.
      </p>
      <a
        href="https://www.mayoclinic.org/diseases-conditions/achilles-tendon-rupture/multimedia/calf-stretch-exercise/img-20008632"
        target="_blank"
        rel="noreferrer"
      >
        Calf stretch photo <ExternalLink size={12} />
      </a>
    </details>
  )
}
