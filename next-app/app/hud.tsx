import { Check, ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react"
import { useEffect, useRef } from "react"
import { useSwipe } from "./use-swipe"
import { sessionTime } from "./timing"
import { days, paths, levels, type Path } from "./plans"
import {
  type Progress,
  scheduledLevel,
  earnedStars,
  type Week,
  slots,
  range,
  shift,
  dateText,
  dateKey,
  sessionAt,
} from "./planner"

export function Knot() {
  return (
    <svg
      className="knot"
      viewBox="0 0 42 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path d="M42 1H33L12 22.8 33 45H42M4 23 14 13 29 28 34 23 29 18 14 33Z" />
      <path
        d="M12 23 17 18 23 24 28 19 32 23 28 27 23 22 17 28Z"
        stroke="#060607"
        strokeWidth="4"
      />
      <path d="M11 23 17 17 28 28 33 23 28 18 17 29Z" />
    </svg>
  )
}

export function Gauge({
  value,
  total,
  tone = "ice",
}: {
  value: number
  total: number
  tone?: string
}) {
  const width = Math.max(0, Math.min(100, (100 * value) / total))
  return (
    <span
      className={"gauge " + tone}
      role="meter"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={tone === "ice" ? "Overall progress" : tone + " sessions"}
    >
      <svg className="finial" viewBox="0 0 18 20" aria-hidden>
        <path d="M17 1H10L1 10L10 19H17L8 10Z M17 5L12 10L17 15" />
      </svg>
      <span className="track">
        <span style={{ transform: "scaleX(" + width / 100 + ")" }} />
      </span>
      <svg className="finial" viewBox="0 0 18 20" aria-hidden>
        <path d="M17 1H10L1 10L10 19H17L8 10Z M17 5L12 10L17 15" />
      </svg>
    </span>
  )
}
export function Hud({
  data,
  week,
  start,
  openWeek,
  offset,
  back,
}: {
  data: Progress
  week: Week
  start: Date
  offset: number
  openWeek: () => void
  back?: () => void
}) {
  const total = paths.reduce((sum, p) => sum + levels[p].length - 1, 1)
  const earned = paths.reduce((sum, p) => sum + earnedStars(data, p), 0)
  const level = 1 + paths.reduce((sum, p) => sum + data.level[p], 0)
  const done = week.order.filter((_, i) => week.entries[i]?.done).length
  return (
    <header className="hud">
      {back && (
        <button className="back" onClick={back} aria-label="Back to skills">
          <ChevronLeft />
          <span>Skills</span>
        </button>
      )}
      <button
        className="rail"
        aria-haspopup="dialog"
        onClick={openWeek}
        aria-label={
          range(start) +
          " · Level " +
          level +
          " of " +
          total +
          " · " +
          done +
          " of 7 sessions · Open week"
        }
      >
        <Knot />
        <span className="stat">
          <small>Week</small>
          {range(start)}
        </span>
        <span className="stat">
          <small>Level</small>
          <b>{level}</b>
          <Gauge value={earned} total={total + 2} />
        </span>
        <span className="stat">
          <small>Sessions</small>
          {done} / 7
        </span>
        <Knot />
      </button>
      <button className="plaque" aria-haspopup="dialog" onClick={openWeek}>
        {offset ? "View week" : "This Week"} <ChevronDown size={18} />
      </button>
    </header>
  )
}
export function Footer({
  week,
  active,
  go,
}: {
  week: Week
  active: Path
  go: (path: Path) => void
}) {
  return (
    <footer aria-label="Skills" role="navigation">
      {(["Books", "Strength", "Yoga"] as Path[]).map((p) => {
        const indices = slots(week, p)
        const count = indices.filter((i) => week.entries[i]?.done).length
        return (
          <button
            key={p}
            className="stat"
            aria-current={p === active ? "true" : undefined}
            onClick={() => go(p)}
            aria-label={
              p + ", " + count + " of " + indices.length + " sessions this week"
            }
          >
            <small>{p}</small>
            <b>
              {count}/{indices.length}
            </b>
            <Gauge tone={p} value={count} total={indices.length} />
          </button>
        )
      })}
    </footer>
  )
}
export function WeekView({
  start,
  today,
  move,
  close,
  data,
  week,
  open,
  offset,
}: {
  offset: number
  start: Date
  today: string
  move: (n: number) => void
  close: () => void
  data: Progress
  week: Week
  open: (i: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  const swipe = useSwipe(move)
  return (
    <dialog
      ref={ref}
      aria-label="Weekly sessions"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet" {...swipe}>
        <button className="dismiss" onClick={close} aria-label="Close week">
          <X />
        </button>
        <div className="week-heading">
          <button aria-label="Previous week" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <h2 aria-live="polite">{range(start)}</h2>
          <button aria-label="Next week" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        {offset !== 0 && (
          <button className="link this-week" onClick={() => move(0)}>
            Back to this week
          </button>
        )}
        {week.order.map((path, i) => {
          const level = scheduledLevel(data, week, i),
            date = shift(start, i)
          const plan = sessionAt(week, i, level, data.strengthMode)
          const minutes =
            path === "Strength" && plan && !week.entries[i]?.done
              ? sessionTime(plan, level).total
              : null
          return (
            <button
              className={"day " + (dateKey(date) === today ? "today" : "")}
              key={i}
              onClick={() => open(i)}
            >
              <span>
                {days[i].slice(0, 3)} <small>{dateText(date)}</small>
              </span>
              <span>
                {path}
                {minutes && (
                  <span className="day-duration">≈ {minutes} min</span>
                )}
                <small>{plan?.name ?? levels[path][level].name}</small>
              </span>
              {week.entries[i]?.done ? (
                <Check aria-label="Done" />
              ) : (
                <ChevronRight />
              )}
            </button>
          )
        })}
      </div>
    </dialog>
  )
}
