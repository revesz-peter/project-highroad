import { ChevronLeft } from "lucide-react"
import { paths, levels, type Path } from "./plans"
import {
  type Progress,
  earnedStars,
  branchesDone,
  characterLevel,
  currentBook,
  sessionsDone,
  dateText,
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
      <path className="spark" pathLength={1} d="M42 1H33L12 22.8 33 45H42" />
    </svg>
  )
}

export function Gauge({
  value,
  total,
  tone = "ice",
  label = tone === "ice" ? "Overall progress" : tone + " stars",
}: {
  value: number
  total: number
  tone?: string
  label?: string
}) {
  const width = Math.max(0, Math.min(100, (100 * value) / total))
  return (
    <span
      className={"gauge " + tone}
      role="meter"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={label}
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
  today,
  unknown,
  openCalendar,
  back,
}: {
  data: Progress
  // Empty until this device's date is known.
  today: string
  // Set until the saved progress has arrived.
  unknown: boolean
  openCalendar: () => void
  back?: () => void
}) {
  const total = paths.reduce((sum, p) => sum + levels[p].length - 1, 1)
  const earned = paths.reduce((sum, p) => sum + earnedStars(data, p), 0)
  const level = characterLevel(data)
  const done = sessionsDone(data)
  const date = today && dateText(new Date(today + "T12:00:00"))
  return (
    <header className={"hud" + (unknown ? " seeking" : "")}>
      <h1 className="page-title">Highroad</h1>
      {back && (
        <button className="back" onClick={back} aria-label="Back to skills">
          <ChevronLeft />
          <span>Skills</span>
        </button>
      )}
      <button
        className="rail"
        aria-haspopup="dialog"
        onClick={openCalendar}
        aria-label={
          "Today, " +
          date +
          " · Level " +
          level +
          " of " +
          total +
          " · " +
          done +
          (done === 1 ? " session" : " sessions") +
          " · Open calendar"
        }
      >
        <Knot />
        <span className="stat">
          <small>Today</small>
          {date || "\u00a0"}
        </span>
        <span className="stat">
          <small>Level</small>
          <b className="figure">{level}</b>
          <Gauge value={earned} total={total + 2} />
        </span>
        <span className="stat">
          <small>Sessions</small>
          <span className="figure">{done}</span>
        </span>
        <Knot />
      </button>
    </header>
  )
}
export function Footer({
  data,
  unknown,
  active,
  go,
}: {
  data: Progress
  unknown: boolean
  active?: Path
  go: (path: Path) => void
}) {
  return (
    <footer className={unknown ? "seeking" : undefined}>
      <nav aria-label="Skills">
        {(["Books", "Strength", "Yoga"] as Path[]).map((p) => {
          // The three stars of the current level, or the three open books.
          const count = branchesDone(
            data,
            p,
            p === "Books" ? currentBook(data) : data.level[p]
          ).filter(Boolean).length
          return (
            <button
              key={p}
              className="stat"
              aria-current={p === active ? "true" : undefined}
              onClick={() => go(p)}
              aria-label={
                p +
                ", " +
                count +
                (p === "Books"
                  ? " of 3 books in this set"
                  : " of 3 sessions for level " + (data.level[p] + 2))
              }
            >
              <small>{p}</small>
              <b className="figure">{count}/3</b>
              <Gauge tone={p} value={count} total={3} />
            </button>
          )
        })}
      </nav>
    </footer>
  )
}
