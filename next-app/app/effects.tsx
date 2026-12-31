import { type CSSProperties, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { useModal } from "./use-modal"
import { books, levels, programs } from "./plans"
import {
  branchesDone,
  characterLevel,
  doneDays,
  needsTest,
  sessionsDone,
  type Gain,
  type Progress,
} from "./planner"
import { quoteOf, type Quote } from "./quotes"
import { Gauge } from "./hud"

const glide = [0.16, 1, 0.3, 1] as const

// The label of a busy button: what is happening, beside a small knot that a
// light runs through.
export function Working({ children }: { children: string }) {
  return (
    <span className="working">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 2 22 12 12 22 2 12Z M12 7.5 16.5 12 12 16.5 7.5 12Z" />
        <path className="spark" pathLength={1} d="M12 2 22 12 12 22 2 12Z" />
      </svg>
      <span>{children}</span>
    </span>
  )
}

// An error. It mounts anew each time, so it opens again.
export function Alarm({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="alarm-room"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      transition={{ duration: 0.5, ease: glide }}
    >
      <p role="alert" className="alarm">
        <i aria-hidden />
        <span>{children}</span>
      </p>
    </motion.div>
  )
}

const sparks = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.13
  const reach = 30 + ((i * 17) % 26)
  return {
    "--x": (Math.cos(angle) * reach).toFixed(1) + "px",
    "--y": (Math.sin(angle) * reach - 8).toFixed(1) + "px",
    "--late": ((i * 7) % 5) * 0.04 + "s",
  } as CSSProperties
})
// Light, a ring and drifting sparks around a star that was just lit.
export function Burst() {
  return (
    <span className="burst" aria-hidden>
      <span className="bloom" />
      <span className="flare" />
      <span className="ring" />
      {sparks.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </span>
  )
}

// Capitals that fade in from left to right, as the game writes them.
function Forged({ text }: { text: string }) {
  const words = text.split(" ")
  return (
    <>
      <span className="page-title">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => {
          const before = words.slice(0, i).join("").length
          return (
            <span key={i}>
              {i > 0 && " "}
              <span className="forged">
                {[...word].map((letter, j) => (
                  <motion.span
                    key={j}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.1 + 0.045 * (before + j),
                      ease: "linear",
                    }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </>
  )
}

// The first thing finished on a day earns that day's quote.
export type Moment = { id: number; gain: Gain; quote?: Quote }
export function momentOf(
  gain: Gain,
  before: Progress,
  after: Progress,
  today: string
): Moment {
  const first =
    doneDays(after).includes(today) && !doneDays(before).includes(today)
  return { id: Date.now(), gain, quote: first ? quoteOf(today) : undefined }
}
// Only a quote stops for a scene. Everything else passes by.
export const isAscent = (moment: Moment | null) => !!moment?.quote

function words(gain: Gain, data: Progress) {
  const { path, level } = gain
  const done = branchesDone(data, path, level)
  const open =
    path !== "Books" && done.every(Boolean) && level === data.level[path]
      ? needsTest(data, path, level)
        ? "The MAX test is open"
        : level + 1 < levels[path].length
          ? "Level " + (level + 2) + " is open"
          : "Every level is complete"
      : ""
  if (gain.kind === "level")
    return {
      title: path + " increased to " + (level + 1),
      line: (path === "Strength"
        ? programs[data.strengthMode ?? "Kettlebell"]
        : levels[path])[level].name,
    }
  if (gain.kind === "book")
    return {
      title: books[level].name + " finished",
      line: data.finished
        ? "Every book is finished"
        : done.every(Boolean)
          ? "Three new books are open"
          : done.filter(Boolean).length + " of 3 books in this set",
      done,
    }
  if (gain.kind === "test") {
    const { reps, exercise } = data.maxTests!.at(-1)!
    return {
      title: "MAX test recorded",
      line: reps + " reps · " + exercise + (open && " · " + open),
    }
  }
  if (path === "Books")
    return { title: "Reading logged", line: books[level].name }
  return {
    title: levels[path][level].sessions[gain.branch].name + " complete",
    line:
      open ||
      (gain.lit
        ? done.filter(Boolean).length + " of 3 stars lit"
        : "Session " + sessionsDone(data)),
    done,
  }
}

function Pips({ done, fresh }: { done: boolean[]; fresh?: number }) {
  return (
    <span className="pips" aria-hidden>
      {done.map((ok, i) => (
        <i
          key={i}
          className={(ok ? "done" : "") + (i === fresh ? " new" : "")}
        />
      ))}
    </span>
  )
}

// Progress is written straight onto the screen, as in the game: "STRENGTH
// INCREASED TO 2", then the level bar that fills and the level it led to.
export function MomentBanner({
  moment,
  data,
}: {
  moment: Moment | null
  data: Progress
}) {
  const shown = moment && !isAscent(moment) ? moment : null
  const text = shown && words(shown.gain, data)
  const kind = shown?.gain.kind
  return (
    <div className="moments" role="status">
      <AnimatePresence>
        {shown && text && (
          <motion.div
            key={shown.id}
            className="moment"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <strong>
              <Forged text={text.title} />
            </strong>
            {kind === "level" || kind === "book" ? (
              <span className="level-progress">
                <span>Level Progress</span>
                <Gauge value={1} total={1} label="Level progress" />
                <b>{characterLevel(data)}</b>
              </span>
            ) : (
              <span className="moment-line">{text.line}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const embers = Array.from(
  { length: 18 },
  (_, i) =>
    ({
      left: ((i * 37) % 100) + "%",
      "--late": -((i * 1.7) % 6) + "s",
      "--time": 5 + ((i * 5) % 4) + "s",
      "--sway": ((i * 29) % 50) - 25 + "px",
    }) as CSSProperties
)

// The first thing finished on a day, with that day's quote.
export function Ascent({
  moment,
  data,
  openJournal,
  close,
}: {
  moment: Moment
  data: Progress
  openJournal: () => void
  close: () => void
}) {
  const ref = useModal()
  const { gain, quote } = moment
  const text = words(gain, data)
  return (
    <dialog
      ref={ref}
      className={"ascent " + gain.path}
      aria-labelledby="ascent-title"
      onCancel={close}
    >
      <span className="embers" aria-hidden>
        {embers.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </span>
      <div className="ascent-scene">
        <span className="ascent-star" aria-hidden>
          <Burst />
        </span>
        <h2 id="ascent-title" tabIndex={-1} autoFocus>
          <Forged text={text.title} />
        </h2>
        {text.done && (
          <Pips done={text.done} fresh={gain.lit ? gain.branch : undefined} />
        )}
        <p className="moment-line">{text.line}</p>
        {quote && (
          <blockquote>
            <p>{quote.text}</p>
            <p className="by">
              {quote.author} · <cite>{quote.source}</cite>
            </p>
          </blockquote>
        )}
        <div className="ascent-actions">
          <button className="primary" onClick={close}>
            Continue
          </button>
          {quote && (
            <button className="link" onClick={openJournal}>
              Open journal
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
