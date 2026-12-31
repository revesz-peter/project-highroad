import { useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useModal } from "./use-modal"
import { days, paths, type Path } from "./plans"
import {
  dateText,
  firstMonth,
  journalYear,
  monthDays,
  sessionName,
  startYear,
  type Progress,
  type Session,
} from "./planner"
import { useSwipe } from "./use-swipe"

const monthOf = (d: Date) => d.getFullYear() * 12 + d.getMonth()
const tint = (path: Path) => "var(--" + path.toLowerCase() + ")"

// One color per skill trained that day, side by side on the turned square.
function fill(sessions: Session[]) {
  const trained = paths.filter((p) => sessions.some((s) => s.path === p))
  const step = 100 / trained.length
  return {
    "--fill":
      "linear-gradient(45deg, " +
      trained
        .map((p, i) => `${tint(p)} ${i * step}% ${(i + 1) * step}%`)
        .join(", ") +
      ")",
    "--glow": "var(--" + trained[0].toLowerCase() + "-glow)",
  } as React.CSSProperties
}
// What was done on each day of a month. The colors are the skills.
export function MonthCalendar({
  data,
  today,
  back,
}: {
  data: Progress
  today: string
  // Set inside the profile.
  back?: () => void
}) {
  const now = monthOf(new Date(today + "T12:00:00"))
  // Opens on this month, or on January of the first year the app is made for.
  const start = Math.max(now, startYear * 12)
  const last = journalYear(today) * 12 + 11
  const [month, setMonth] = useState(start)
  const [selected, setSelected] = useState("")
  const first = Math.min(now, firstMonth(data) ?? now)
  const list = monthDays(data, month)
  const lead = (list[0].date.getDay() + 6) % 7
  const cells = [...Array<null>(lead).fill(null), ...list]
  const title = list[0].date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })
  const shown = list.find((d) => d.key === selected)
  function move(step: number) {
    const next = Math.max(first, Math.min(last, month + step))
    if (next === month) return
    setMonth(next)
    setSelected("")
  }
  const swipe = useSwipe(move)

  return (
    <div className="calendar" {...swipe}>
      <div className="calendar-heading">
        <button
          type="button"
          aria-label="Previous month"
          disabled={month <= first}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <h2 id={back && "access-heading"} aria-live="polite">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Next month"
          disabled={month >= last}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <table>
        <thead>
          <tr>
            {days.map((day) => (
              <th key={day} scope="col" abbr={day}>
                {day.slice(0, 1)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Always six rows, so the sheet keeps its height between months. */}
          {Array.from({ length: 6 }, (_, row) => (
            <tr key={row}>
              {Array.from({ length: 7 }, (_, column) => {
                const day = cells[row * 7 + column]
                if (!day) return <td key={column} />
                const { key, date, sessions } = day
                const done = sessions.length > 0
                return (
                  <td key={column}>
                    <button
                      type="button"
                      className={
                        "calendar-day" +
                        (done ? " done" : "") +
                        (key === today ? " today" : "")
                      }
                      style={done ? fill(sessions) : undefined}
                      disabled={key > today}
                      aria-pressed={key === selected}
                      aria-current={key === today ? "date" : undefined}
                      onClick={() => setSelected(key === selected ? "" : key)}
                    >
                      {date.getDate()}
                      {done && (
                        <span className="page-title">
                          {", " +
                            paths
                              .filter((p) => sessions.some((s) => s.path === p))
                              .join(" and ")}
                        </span>
                      )}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {/* One line: the chosen day, or what the month holds. */}
      <p className="calendar-line" aria-live="polite">
        {shown ? (
          <>
            <span>{dateText(shown.date)}</span>
            {shown.sessions.length
              ? shown.sessions.map((s, i) => (
                  <span key={i}>
                    <i className={s.path} aria-hidden /> {sessionName(s)}
                  </span>
                ))
              : "Nothing logged"}
          </>
        ) : (
          paths.map((path) => (
            <span key={path}>
              <i className={path} aria-hidden /> {path}{" "}
              {list.reduce(
                (sum, d) =>
                  sum + d.sessions.filter((s) => s.path === path).length,
                0
              )}
            </span>
          ))
        )}
      </p>
      {back && (
        <button type="button" className="link" onClick={back}>
          <ChevronLeft size={17} aria-hidden /> Profile
        </button>
      )}
    </div>
  )
}

// The calendar on its own, opened from the top bar.
export function CalendarDialog({
  data,
  today,
  close,
}: {
  data: Progress
  today: string
  close: () => void
}) {
  const ref = useModal()
  return (
    <dialog
      ref={ref}
      aria-label="Calendar"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet access">
        <button className="dismiss" onClick={close} aria-label="Close calendar">
          <X />
        </button>
        <MonthCalendar data={data} today={today} />
      </div>
    </dialog>
  )
}
