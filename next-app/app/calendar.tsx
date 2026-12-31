import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { days, levels, paths, pattern, type Path } from "./plans"
import {
  firstMonth,
  monthDays,
  planFor,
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
function describe({ path, level, branch, mode }: Session) {
  return path === "Books"
    ? levels.Books[level].name
    : planFor(path, branch, level, mode ?? "Mixed")!.name +
        ", level " +
        (level + 1)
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
  const last = monthOf(new Date(today + "T12:00:00"))
  const [month, setMonth] = useState(last)
  const [selected, setSelected] = useState(today)
  const [week, setWeek] = useState(false)
  const first = Math.min(last, firstMonth(data) ?? last)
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
    setSelected(next === last ? today : "")
  }
  const swipe = useSwipe(move)

  if (week)
    return (
      <div className="calendar">
        <h2 id="access-heading">Suggested week</h2>
        <p>
          One balanced way to spread the skills. Nothing depends on it: any
          skill counts on any day. A rest day between strength sessions helps.
        </p>
        <ul className="rhythm">
          {pattern.map((path, i) => (
            <li key={days[i]}>
              <span>{days[i]}</span>
              <i className={path} aria-hidden /> {path}
            </li>
          ))}
        </ul>
        <button type="button" className="link" onClick={() => setWeek(false)}>
          <ChevronLeft size={17} aria-hidden /> Calendar
        </button>
      </div>
    )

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
        <h2 id="access-heading" aria-live="polite">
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
                      onClick={() => setSelected(key)}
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
      <div className="calendar-detail" aria-live="polite">
        {!shown ? (
          <p>Tap a day to see what you did.</p>
        ) : (
          <>
            <small>
              {shown.key === today
                ? "Today"
                : shown.date.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
            </small>
            {shown.sessions.map((s, i) => (
              <p key={i}>
                <i className={s.path} aria-hidden /> {s.path}
                {" · " + describe(s)}
              </p>
            ))}
            {!shown.sessions.length && <p>Nothing logged</p>}
          </>
        )}
      </div>
      <ul className="calendar-key" aria-label={"Sessions in " + title}>
        {paths.map((path) => (
          <li key={path}>
            <i className={path} aria-hidden /> {path}{" "}
            <b>
              {list.reduce(
                (sum, d) =>
                  sum + d.sessions.filter((s) => s.path === path).length,
                0
              )}
            </b>
          </li>
        ))}
      </ul>
      <div className="calendar-links">
        {back && (
          <button type="button" className="link" onClick={back}>
            <ChevronLeft size={17} aria-hidden /> Profile
          </button>
        )}
        <button type="button" className="link" onClick={() => setWeek(true)}>
          Suggested week <ChevronRight size={17} aria-hidden />
        </button>
      </div>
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
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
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
