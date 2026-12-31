import { useState, useSyncExternalStore, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useModal } from "./use-modal"
import { doneDays, sessionName, type Progress } from "./planner"
import { quoteOf } from "./quotes"
import { useSwipe } from "./use-swipe"

const query = "(min-width: 760px)"
function useWide() {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", changed)
      return () => media.removeEventListener("change", changed)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
// How far the left half of the book leans, in degrees. The styles match it.
const lean = 3.5

function DayPage({ data, date }: { data: Progress; date: string }) {
  const { text, author, source } = quoteOf(date)
  const names = data.journal
    .filter((s) => s.done && s.date === date)
    .map(sessionName)
  return (
    <>
      <h2>
        <span>
          {new Date(date + "T12:00:00").toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        <span>{[...new Set(names)].join(", ")}</span>
      </h2>
      <p>{text}</p>
      <p className="by">
        {author}
        <cite>{source}</cite>
      </p>
    </>
  )
}

// An open book, as in the game: two pages on a wide screen, one on a phone.
// Every day with a finished session has a page. It opens at the newest one.
export function Journal({
  data,
  close,
}: {
  data: Progress
  close: () => void
}) {
  const ref = useModal()
  const reduced = useReducedMotion()
  const wide = useWide()
  const days = doneDays(data)
  const pages: ReactNode[] = days.length
    ? days.map((date) => <DayPage key={date} data={data} date={date} />)
    : [
        <p key="empty">
          Finish a session, and the day gets its page here, with a few words to
          take along.
        </p>,
      ]
  const size = wide ? 2 : 1
  const last = pages.length - 1
  // The first page in view. Kept on a left page when two are shown.
  const [at, setAt] = useState(last)
  const [turned, setTurned] = useState<number | null>(null)
  const here = at - (at % size)
  const from = turned === null ? null : turned - (turned % size)
  function turn(step: number) {
    const next = here + step * size
    if (next < 0 || next > last) return
    setTurned(reduced ? null : here)
    setAt(next)
  }
  const swipe = useSwipe(turn)
  const forward = from !== null && here > from
  // While a leaf turns, the pages beneath belong to both openings.
  const early = from === null ? here : Math.min(from, here)
  const late = from === null ? here : Math.max(from, here)
  const leaf = (index: number, side: "verso" | "recto") => (
    <div className={"leaf " + side}>
      <div className="leaf-text">{pages[index]}</div>
    </div>
  )
  return (
    <dialog
      ref={ref}
      className="journal"
      aria-label="Journal"
      tabIndex={-1}
      onCancel={close}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (e.key === "ArrowLeft" || e.key === "a") turn(-1)
        if (e.key === "ArrowRight" || e.key === "d") turn(1)
      }}
      {...swipe}
    >
      <motion.div
        className="tome"
        initial={{ opacity: 0, y: 70, rotateX: 28, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="spread" aria-live="polite">
          {wide && <div className="side verso">{leaf(early, "verso")}</div>}
          <div className="side recto">
            {leaf(wide ? late + 1 : late, "recto")}
          </div>
          {from !== null && (
            <motion.div
              key={from + "-" + here}
              className="turning"
              aria-hidden
              inert
              initial={
                forward
                  ? { rotateY: 0, skewY: 0 }
                  : { rotateY: -180, skewY: lean }
              }
              animate={
                forward
                  ? { rotateY: -180, skewY: lean }
                  : { rotateY: 0, skewY: 0 }
              }
              transition={{ duration: 0.9, ease: [0.45, 0.05, 0.25, 1] }}
              onAnimationComplete={() => setTurned(null)}
            >
              <div className="face front">
                {leaf(wide ? early + 1 : early, "recto")}
              </div>
              <div className="face back">
                {wide ? leaf(late, "verso") : <div className="leaf verso" />}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
      <div className="controls">
        <span>
          <button
            aria-label="Previous page"
            disabled={here === 0}
            onClick={() => turn(-1)}
          >
            <i>
              <ChevronLeft />
            </i>
          </button>
          <button
            aria-label="Next page"
            disabled={here + size > last}
            onClick={() => turn(1)}
          >
            <i>
              <ChevronRight />
            </i>
          </button>
          <span aria-hidden>Turn Pages</span>
        </span>
        <button onClick={close}>
          <i>
            <X />
          </i>
          Close
        </button>
      </div>
    </dialog>
  )
}
