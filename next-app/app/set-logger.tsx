import { useState } from "react"
import type { Routine } from "./plans"
import { loadLabel, setTarget, type LoggedSet } from "./sets"

function describe(sets: LoggedSet[], unit: string) {
  return sets
    .map((s) =>
      [s.side?.[0], s.kg ? s.kg + " kg ×" : null, s.reps, unit]
        .filter(Boolean)
        .join(" ")
    )
    .join(" · ")
}

export function SetLogger({
  plan,
  index,
  records,
  last,
  disabled,
  onChange,
}: {
  plan: Routine
  index: number
  records: LoggedSet[]
  last?: LoggedSet[]
  disabled: boolean
  onChange: (sets: LoggedSet[]) => void
}) {
  const next = setTarget(plan, index, records)
  const [right, setRight] = useState(false)
  const side = next.side && !records.length && right ? "Right" : next.side
  const label = loadLabel(next.lift)
  const weight =
    records.at(-1)?.kg ?? (last?.[records.length] ?? last?.at(-1))?.kg
  const finished = records.length >= next.total
  if (disabled && !records.length) return null
  return (
    <div className="set-log">
      <div className="set-status" aria-live="polite">
        <strong>
          {disabled ? "Recorded" : finished ? "All sets logged" : next.position}
        </strong>
        {side &&
          !disabled &&
          !finished &&
          (!records.length ? (
            <button
              type="button"
              onClick={() => setRight(!right)}
              aria-label="Switch starting side"
            >
              {side} first ⇄
            </button>
          ) : (
            <span>{side}</span>
          ))}
        {!!records.length && !disabled && (
          <button type="button" onClick={() => onChange(records.slice(0, -1))}>
            Undo last
          </button>
        )}
      </div>
      {!disabled && !finished && (
        <form
          key={records.length}
          onSubmit={(event) => {
            event.preventDefault()
            const fields = new FormData(event.currentTarget)
            const reps = Number(fields.get("reps"))
            const kg = Number(fields.get("kg"))
            onChange([
              ...records,
              { reps, ...(kg ? { kg } : {}), ...(side ? { side } : {}) },
            ])
          }}
        >
          {label && (
            <label>
              {label}
              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                max="500"
                step="any"
                name="kg"
                placeholder="—"
                defaultValue={weight}
              />
            </label>
          )}
          <label>
            {next.unit}
            <input
              name="reps"
              type="number"
              inputMode="numeric"
              min="1"
              max="999"
              required
              defaultValue={next.reps}
            />
          </label>
          <button type="submit">
            {side ? "Log " + side.toLowerCase() : "Log set"}
          </button>
        </form>
      )}
      {records.length > 0 && (
        <div className="set-history">{describe(records, next.unit)}</div>
      )}
      {!disabled && last && (
        <details className="set-last">
          <summary>Last time · {describe(last.slice(-1), next.unit)}</summary>
          {describe(last, next.unit)}
        </details>
      )}
    </div>
  )
}
