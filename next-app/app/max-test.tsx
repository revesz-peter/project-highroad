import { useState, type RefObject } from "react"
import { X } from "lucide-react"
import {
  dateKey,
  previousTest,
  recordTest,
  testExercises,
  weightedTest,
  type Progress,
  type MaxTest,
} from "./planner"
import { levels } from "./plans"

const cues: Record<MaxTest["exercise"], string> = {
  "Push-ups":
    "Keep a straight line from head to heels. Lower the chest close to the floor each time, then straighten both arms together.",
  "Pull-ups":
    "Use a secure bar and an overhand grip. Start with straight arms, bring your chin above the bar without kicking, then lower under control.",
  "Knee push-ups":
    "Pad the knees. Keep a straight line from knees to head. Lower the chest close to the floor and press to straight arms.",
  "Kettlebell goblet squat":
    "Keep one light bell close to the chest. Squat to the same comfortable depth with heels down, then stand tall.",
  "Dumbbell squat":
    "Use two light dumbbells at your sides. Squat to the same comfortable depth with heels down, then stand tall. Log the combined weight.",
}

export function MaxDialog({
  dialog,
  data,
  save,
  ready,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  data: Progress
  save: (data: Progress) => void
  ready: boolean
}) {
  const mode = data.strengthMode ?? "Kettlebell"
  const choices = testExercises.filter((name) => {
    if (name === "Kettlebell goblet squat") return mode !== "Dumbbell"
    if (name === "Dumbbell squat")
      return mode === "Dumbbell" || mode === "Mixed"
    return true
  })
  const tests = [...(data.maxTests ?? [])].sort((a, b) => b.level - a.level)
  const level = data.level.Strength
  const next =
    Math.ceil((level + 1) / 3) * 3 +
    (tests.some((t) => t.level === level) ? 3 : 0)
  const [exercise, setExercise] = useState<MaxTest["exercise"]>("Push-ups")
  const [practice, setPractice] = useState(false)
  const [weight, setWeight] = useState("")
  const weighted = weightedTest(exercise)
  const choice = {
    level,
    exercise,
    practice: weighted || practice,
    kg: weighted ? Number(weight) : undefined,
  }
  const previous = previousTest(data, choice)
  return (
    <dialog ref={dialog} aria-label="MAX records">
      <div className="sheet max-sheet">
        <button
          className="dismiss"
          aria-label="Close MAX records"
          onClick={() => dialog.current?.close()}
        >
          <X size={19} />
        </button>
        <h3>{ready ? "MAX test · Level " + (level + 1) : "MAX records"}</h3>
        {ready ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const result = {
                ...choice,
                reps: Number(new FormData(event.currentTarget).get("reps")),
                date: dateKey(new Date()),
              }
              const updated = recordTest(data, result)
              if (updated !== data) {
                dialog.current?.close()
                save(updated)
              }
            }}
          >
            <p>
              On a fresh day, warm up, try a few easy reps and rest. Do one
              continuous set. Count only clean reps. Stop if form slips or
              anything hurts.
            </p>
            <label>
              Movement
              <select
                value={exercise}
                onChange={(e) => {
                  setExercise(e.target.value as MaxTest["exercise"])
                  setWeight("")
                }}
              >
                {choices.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <p>{cues[exercise]}</p>
            {weighted ? (
              <p>Light practice set only. Leave two reps in reserve.</p>
            ) : (
              <label className="practice-toggle">
                <input
                  type="checkbox"
                  checked={practice}
                  onChange={(e) => setPractice(e.target.checked)}
                />
                Practice set · Leave two reps in reserve
              </label>
            )}
            <div className="result-inputs" key={exercise}>
              {weighted && (
                <label>
                  Total kg
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.01"
                    max="500"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </label>
              )}
              <label>
                Clean reps
                <input
                  name="reps"
                  required
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="999"
                  step="1"
                />
              </label>
            </div>
            <p aria-live="polite">
              {previous
                ? "Last time · " +
                  previous.reps +
                  " reps at level " +
                  (previous.level + 1) +
                  ". "
                : ""}
              Any count unlocks progress, including zero.
            </p>
            <div className="actions">
              <button type="submit" className="primary">
                Save result
              </button>
              <button
                type="button"
                className="link"
                onClick={() => dialog.current?.close()}
              >
                Later
              </button>
            </div>
          </form>
        ) : (
          <p>
            {next <= levels.Strength.length
              ? "Next MAX test · Level " +
                next +
                ". Complete all three branches to unlock it. Choose push-ups, pull-ups or a practice set. No minimum score."
              : "Last checkpoint recorded."}
          </p>
        )}
        {tests.length > 0 && (
          <section aria-label="Past results" className="results">
            <h4>Past results</h4>
            {tests.map((t) => {
              const prior = previousTest(data, t)
              const change = prior && t.reps - prior.reps
              return (
                <div key={t.level}>
                  <span>
                    {t.exercise}
                    {t.kg ? " · " + t.kg + " kg" : ""}
                    <small>
                      Level {t.level + 1} · {t.date} ·{" "}
                      {t.practice ? "Practice" : "MAX"}
                    </small>
                  </span>
                  <span>
                    {t.reps} reps
                    {change !== undefined && (
                      <small>
                        {change > 0 ? "+" : ""}
                        {change} vs last
                      </small>
                    )}
                  </span>
                </div>
              )
            })}
          </section>
        )}
      </div>
    </dialog>
  )
}
