import { GuidedSession } from "./guided-session"
import { SetLogger } from "./set-logger"
import { previousSets, updateSets, setTarget } from "./sets"
import {
  StrengthPicker,
  SessionHeading,
  BellPractice,
  Ladder,
  RestClock,
} from "./strength-controls"
import { Movement, Finish } from "./movement"
import { Demo } from "./demo"
import { Knot } from "./hud"
import { armChime } from "./workout-aids"
import { MaxDialog } from "./max-test"
import {
  useEffect,
  useEffectEvent,
  useState,
  useRef,
  type RefObject,
} from "react"
import { motion } from "motion/react"
import {
  Check,
  LockKeyhole,
  ChevronLeft,
  X,
  ChevronDown,
  ChevronRight,
  ArrowUp,
  ExternalLink,
} from "lucide-react"
import {
  books,
  lifts,
  handlingDrills,
  alternatives,
  days,
  levels,
  programs,
  originalBell,
  modeDescriptions,
  difficulty,
  type Path,
} from "./plans"
import {
  type Progress,
  type Entry,
  getWeek,
  saveEntry,
  advanceLevel,
  shift,
  dateText,
  slots,
  sessionAt,
  workoutEntry,
  workoutMode,
  branchesDone,
  unlocked,
  groupStart,
  currentBook,
  firstSlot,
  milestone,
  needsTest,
  levelStep,
} from "./planner"

type Props = {
  // Set for guests, whose progress lives only in this browser.
  keep?: () => void
  confirmation: RefObject<HTMLDialogElement | null>
  path: Path
  weekKey: string
  start: Date
  slot: number
  level: number
  data: Progress
  save: (data: Progress) => void
  open: (index: number, level?: number, updated?: Progress) => void
  nextWeek: (updated?: Progress) => void
}

export function PracticeView({
  path,
  weekKey,
  start,
  slot,
  level,
  data,
  save,
  keep,
  open,
  nextWeek,
  confirmation: confirm,
}: Props) {
  const current = data.level[path]
  const week = getWeek(data, weekKey)
  const reading = path === "Books"
  const saved = week.entries[slot]
  const preference = data.strengthMode ?? "Kettlebell"
  const mode = workoutMode(saved, level, preference)
  const indices = slots(week, path)
  const entry: Entry =
    path === "Strength" && !(saved?.done && saved.level !== level)
      ? workoutEntry(saved, level, mode, indices.indexOf(slot))
      : saved && (saved.done || saved.level === level)
        ? saved
        : {
            level,
            done: false,
            checked: [],
            note: "",
          }

  const [guided, setGuided] = useState(false)
  const [peek, setPeek] = useState<number | null>(null)
  const library = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (peek !== null)
      library.current
        ?.querySelector('[aria-expanded="true"]')
        ?.scrollIntoView({ block: "start" })
  }, [peek])
  const programsDialog = useRef<HTMLDialogElement>(null)
  const [showLock, setShowLock] = useState(false)
  const legacy =
    saved?.done &&
    saved.level === level &&
    mode === "Kettlebell" &&
    !saved.bellVersion
  const items =
    path === "Strength"
      ? legacy
        ? originalBell
        : programs[mode]
      : levels[path]
  const last = current === items.length - 1
  const done = branchesDone(data, path, level)
  const records = useRef<HTMLDialogElement>(null)
  const due = needsTest(data, path, level)
  const testReady = done.every(Boolean) && due
  const ready = done.every(Boolean) && !due
  const plan = sessionAt(week, slot, level, mode)
  const book = books[level]
  const past = reading
    ? groupStart(level) < groupStart(current)
    : level < current
  const booked = !!week.entries[slot]?.done && entry.level !== level
  const preview = past || booked
  const log = entry.level === level ? entry.training?.[mode] : undefined
  const [expanded, setExpanded] = useState<number | null>(() => {
    if (!plan || entry.done || preview || !log?.active) return null
    const index = plan.moves.findIndex(
      ([, , , demo]) => "lift" in demo && demo.lift === log.active
    )
    if (index < 0 || !log.sets[log.active]?.length) return null
    return index
  })
  const read = data.read.includes(level)
  const nextSlot = firstSlot(data, week, path)
  const branch = reading ? level % 3 : indices.indexOf(slot)
  // Offer the next open session once this one is logged.
  const upNext =
    !reading && entry.done && !past && !done.every(Boolean)
      ? indices.find((i, n) => !done[n] && !week.entries[i]?.done)
      : undefined
  const previous = levelStep(data, path, level, -1)
  const forward = levelStep(data, path, level, 1)
  const missing = done.flatMap((ok, i) =>
    ok
      ? []
      : [
          reading
            ? books[groupStart(level) + i].name
            : levels[path][level].sessions[i].name,
        ]
  )
  function stepLevel(step: -1 | 1) {
    const action = step < 0 ? previous : forward
    if (action === "browse") showLevel(level + step)
    if (action === "locked") setShowLock((v) => !v)
    if (action === "test" || action === "advance") confirm.current?.showModal()
  }
  const keyStep = useEffectEvent((step: -1 | 1) => stepLevel(step))
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof Element &&
          e.target.closest(".demo, input, select, textarea"))
      )
        return
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault()
        keyStep(e.key === "ArrowLeft" ? -1 : 1)
      }
    }
    window.addEventListener("keydown", navigate)
    return () => window.removeEventListener("keydown", navigate)
  }, [])

  function complete() {
    save(
      saveEntry(data, weekKey, slot, {
        ...entry,
        level,
        done: !entry.done,
        checked:
          entry.done || !plan
            ? []
            : Array.from(
                { length: plan.moves.length + Number(!!plan.handling) },
                (_, i) => i
              ),
      })
    )
  }
  function toggleMove(i: number) {
    save(
      saveEntry(data, weekKey, slot, {
        ...entry,
        level,
        checked: entry.checked.includes(i)
          ? entry.checked.filter((n) => n !== i)
          : [...entry.checked, i],
      })
    )
  }
  const rest =
    plan && path === "Strength" && !preview && !entry.done ? (
      <RestClock
        key={mode + (log?.restUntil ?? 0)}
        circuit={!!plan.rounds}
        end={log?.restUntil ?? 0}
        setEnd={(restUntil) =>
          save(
            saveEntry(data, weekKey, slot, {
              ...entry,
              training: {
                ...entry.training,
                [mode]: {
                  sets: {},
                  ...log,
                  restUntil,
                  updated: Date.now(),
                },
              },
            })
          )
        }
      />
    ) : null
  function exercise(i: number) {
    if (!plan) return null
    const [name, , tip, demo] = plan.moves[i]
    const records = "lift" in demo ? (log?.sets[demo.lift] ?? []) : []
    const swap = "lift" in demo ? alternatives[demo.lift] : undefined
    return (
      <>
        {" "}
        {"lift" in demo && (
          <SetLogger
            plan={plan}
            index={i}
            records={records}
            disabled={preview || entry.done}
            last={previousSets(data, weekKey, slot, mode, demo.lift)}
            onChange={(sets) => {
              armChime()
              save(
                saveEntry(
                  data,
                  weekKey,
                  slot,
                  updateSets(entry, mode, plan, i, sets, Date.now())
                )
              )
            }}
          />
        )}
        <Demo guide={demo} name={name} />
        <p>{tip}</p>
        {swap && (
          <details className="swap">
            <summary>
              Alternative · {lifts[swap[0]][0]} · {swap[1]}
              <ChevronDown size={16} />
            </summary>
            <Demo guide={{ lift: swap[0] }} name={lifts[swap[0]][0]} />
            <p>{lifts[swap[0]][1]}</p>
          </details>
        )}
      </>
    )
  }
  function checkMove(name: string, i: number) {
    return (
      !preview && (
        <button
          className="check"
          disabled={entry.done}
          aria-pressed={entry.done || entry.checked.includes(i)}
          aria-label={name}
          onClick={() => toggleMove(i)}
        >
          {(entry.done || entry.checked.includes(i)) && <Check size={15} />}
        </button>
      )
    )
  }
  function advance() {
    const next = advanceLevel(data, weekKey, slot, level)
    save(next)
    confirm.current?.close()
    if (
      !reading &&
      next.level[path] !== current &&
      indices.every((i) => week.entries[i]?.done)
    ) {
      nextWeek(next)
      return
    }
    open(
      firstSlot(next, week, path),
      reading ? currentBook(next) : next.level[path],
      next
    )
  }
  function showLevel(index: number) {
    library.current?.close()
    open(slot, index)
    window.scrollTo(0, 0)
  }
  return (
    <motion.section
      className="routine"
      initial={{ opacity: 0.15 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
    >
      <div className="level-nav">
        <button
          className="step-arrow"
          aria-label={reading ? "Previous book" : "Previous level"}
          disabled={previous === "end"}
          onClick={() => stepLevel(-1)}
        >
          <ChevronLeft size={26} />
        </button>
        <div>
          <button
            className="level-index"
            aria-haspopup="dialog"
            aria-label={reading ? "Book list" : "Level list"}
            onClick={() => {
              library.current?.showModal()
              library.current
                ?.querySelector('[aria-current="step"]')
                ?.scrollIntoView({ block: "nearest" })
            }}
          >
            {reading ? "Book" : "Level"} {level + 1} / {items.length}
            {past ? " · Review" : ""} <ChevronDown size={14} />
          </button>
          <h2>{items[level].name}</h2>
        </div>
        <button
          className={"step-arrow " + forward}
          aria-label={reading ? "Next book" : "Next level"}
          title={
            forward === "locked"
              ? "View requirements"
              : forward === "test"
                ? "MAX test"
                : reading
                  ? "Next book"
                  : "Next level"
          }
          disabled={forward === "end"}
          onClick={() => stepLevel(1)}
        >
          <ChevronRight size={26} />
          {forward === "locked" && <LockKeyhole size={11} />}
        </button>
      </div>
      {showLock && forward === "locked" && (
        <p className="lock-info" role="status">
          {due ? "Before the MAX test, complete " : "Complete "}
          {missing.join(" · ")}
          {due ? "." : " to unlock the next " + (reading ? "set." : "level.")}
        </p>
      )}
      <dialog
        ref={library}
        aria-label={reading ? "Book list" : "Level list"}
        onClick={(e) => {
          if (e.target === e.currentTarget) library.current?.close()
        }}
      >
        <div className="sheet level-library">
          <header className="library-title">
            <button
              className="dismiss"
              aria-label="Close list"
              onClick={() => library.current?.close()}
            >
              <X size={18} />
            </button>
            <h3>
              {path} · {reading ? "Book list" : "Level list"}
            </h3>
            <small>
              Tap a locked {reading ? "book" : "level"} to preview it.
            </small>
            {path === "Strength" && (
              <button
                className="link"
                onClick={() => {
                  library.current?.close()
                  ;(testReady ? confirm : records).current?.showModal()
                }}
              >
                MAX records <ChevronRight size={15} />
              </button>
            )}
          </header>
          {items.map((b, i) => (
            <div key={i}>
              <button
                className="book-row"
                aria-current={i === level ? "step" : undefined}
                aria-expanded={unlocked(data, path, i) ? undefined : peek === i}
                onClick={() =>
                  unlocked(data, path, i)
                    ? showLevel(i)
                    : setPeek(peek === i ? null : i)
                }
              >
                <span>
                  {(
                    reading
                      ? data.read.includes(i)
                      : i < current ||
                        (i === current &&
                          branchesDone(data, path, i).every(Boolean) &&
                          !needsTest(data, path, i))
                  ) ? (
                    <Check aria-label={"Completed " + (i + 1)} size={18} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span>
                  {b.name}
                  <small>
                    {"author" in b
                      ? b.author
                      : "Tier " +
                        (Math.floor(i / 3) + 1) +
                        " · " +
                        difficulty(i)}
                    {path === "Strength" && milestone(i) && " · MAX test"}
                  </small>
                </span>
                {unlocked(data, path, i) ? (
                  <ChevronRight size={16} />
                ) : (
                  <LockKeyhole size={15} aria-label="Locked" />
                )}
              </button>
              {peek === i && !unlocked(data, path, i) && (
                <div className="level-preview">
                  {"sessions" in b
                    ? b.sessions.map((s) => (
                        <div key={s.name}>
                          <strong>{s.name}</strong>
                          {s.moves.map(([name, dose]) => (
                            <div key={name}>
                              {name} <span>{dose}</span>
                            </div>
                          ))}
                        </div>
                      ))
                    : b.prompt}
                </div>
              )}
            </div>
          ))}
        </div>
      </dialog>
      <>
        {path === "Strength" && plan && (
          <>
            <div className="practice-tools">
              <button
                aria-haspopup="dialog"
                aria-label={"Strength program · " + preference}
                onClick={() => programsDialog.current?.showModal()}
              >
                {preference}
                <ChevronDown size={13} />
              </button>
              {!legacy && (
                <SessionHeading
                  key={mode}
                  plan={plan}
                  level={level}
                  mode={mode}
                />
              )}
            </div>
            <dialog
              ref={programsDialog}
              aria-label="Strength program"
              onClick={(e) => {
                if (e.target === e.currentTarget)
                  programsDialog.current?.close()
              }}
            >
              <div className="sheet select-program">
                <button
                  className="dismiss"
                  aria-label="Close programs"
                  onClick={() => programsDialog.current?.close()}
                >
                  <X size={18} />
                </button>
                <h3>Strength program</h3>
                <StrengthPicker
                  mode={preference}
                  select={(m) => {
                    programsDialog.current?.close()
                    if (m !== preference) {
                      setExpanded(null)
                      save({ ...data, strengthMode: m })
                    }
                  }}
                />
                <p>{modeDescriptions[preference]} Your level stays the same.</p>
              </div>
            </dialog>
            {legacy || mode !== preference ? (
              <p className="program-caption">
                Logged with {mode}
                {legacy ? " · Original routine" : ""}. Changes apply to open
                sessions.
              </p>
            ) : null}
          </>
        )}
        <div className="session-line">
          <h3>
            {reading ? "Reading" : levels[path][level].sessions[branch].name}{" "}
            <small>
              {days[slot].slice(0, 3)}, {dateText(shift(start, slot))}
            </small>
          </h3>
          <span className="pips" aria-hidden>
            {done.map((ok, i) => (
              <i
                key={i}
                className={(ok ? "done " : "") + (i === branch ? "here" : "")}
              />
            ))}
          </span>
        </div>
        {plan ? (
          <>
            {!preview && !entry.done && (
              <>
                <button
                  className="launch-guide"
                  aria-haspopup="dialog"
                  onClick={() => setGuided(true)}
                >
                  <Knot />
                  <span>
                    {" "}
                    {(entry.checked.length || log?.active
                      ? "Continue "
                      : "Start ") +
                      (path === "Strength" ? "workout" : "practice")}
                  </span>{" "}
                  <Knot />
                </button>
                {guided && (
                  <GuidedSession
                    plan={plan}
                    mode={mode}
                    strength={path === "Strength"}
                    level={level}
                    checked={entry.checked}
                    start={log?.active ? expanded : null}
                    exercise={exercise}
                    rest={rest}
                    mark={toggleMove}
                    close={() => setGuided(false)}
                    complete={complete}
                  />
                )}
              </>
            )}
            {plan.rounds && (
              <div className="circuit">
                {plan.rounds} rounds · Check each exercise after the final round
              </div>
            )}
            <p className="session-cue">{plan.guide}</p>
            {plan.ladder && (
              <Ladder rungs={plan.ladder} sides={mode === "Kettlebell"} />
            )}
            {path === "Strength" && <Movement name={plan.name} level={level} />}
            <div className="moves" key={mode}>
              {plan.handling && (
                <div className="skill-exercise">
                  {checkMove(
                    handlingDrills[plan.handling.drill].name,
                    plan.moves.length
                  )}
                  <BellPractice skill={plan.handling} />
                </div>
              )}
              {plan.moves.map(([name, dose, , demo], i) => {
                const records =
                  "lift" in demo ? (log?.sets[demo.lift] ?? []) : []
                return (
                  <div key={name}>
                    {checkMove(name, i)}
                    <details
                      name="exercise"
                      open={expanded === i}
                      onToggle={(e) => {
                        const shown = e.currentTarget.open
                        setExpanded((previous) =>
                          shown ? i : previous === i ? null : previous
                        )
                      }}
                    >
                      <summary>
                        {name}
                        <span>
                          {dose}
                          {!!records.length && (
                            <small className="set-count">
                              {records.length} /{" "}
                              {setTarget(plan, i, records).total} logged
                            </small>
                          )}
                        </span>
                        <ChevronDown size={16} />
                      </summary>
                      {!guided && expanded === i && exercise(i)}
                    </details>
                  </div>
                )
              })}
            </div>
            {path === "Strength" ? (
              <>
                {!guided && (expanded !== null || !!log?.restUntil) && rest}
                <Finish name={plan.name} level={level} mode={mode} />
              </>
            ) : (
              <details className="guidance">
                <summary>
                  Practice & progression
                  <ChevronDown size={16} />
                </summary>
                <p>
                  Hatha uses steady holds, Vinyasa links poses to breath, and
                  Yin uses quiet, comfortable holds followed by rest. Switch
                  sides where indicated. Stop for pain or dizziness and ask an
                  instructor about unfamiliar movements.
                </p>
                <p>
                  Repeat the week until your breathing stays easy and you can
                  transition with control. Keep the Yin day gentle at every
                  level.
                </p>
                <p>
                  For a short practice, choose the first three movements and
                  finish lying down. Move slowly between standing and floor
                  work. Use a wall or chair for support.
                </p>
              </details>
            )}
          </>
        ) : (
          <>
            <h3>
              {book.author}{" "}
              <small className="difficulty">{difficulty(level)}</small>
            </h3>
            <p>
              {book.url ? (
                <a href={book.url} target="_blank" rel="noreferrer">
                  {book.category} <ExternalLink size={12} />
                </a>
              ) : (
                book.category
              )}
            </p>
            <p>
              Read for 30 minutes at your own pace. Stay on this level for as
              many weeks as you need.
            </p>
            <p className="prompt">{book.prompt}</p>
          </>
        )}
        {entry.note && !preview && <p>{entry.note}</p>}
        {!past && booked && (
          <p>
            {reading
              ? "This week’s reading session is logged. You can still finish this book."
              : "This date is already logged at level " +
                (entry.level + 1) +
                "."}
          </p>
        )}
        <div className="actions">
          {past ? (
            <button
              className="link"
              onClick={() =>
                open(nextSlot, reading ? currentBook(data) : current)
              }
            >
              Back to current {reading ? "set" : "level"}
            </button>
          ) : (
            <>
              {!booked &&
                (entry.done ? (
                  <>
                    <span className="saved">
                      <Check size={17} /> Session complete
                    </span>
                    <button className="link" onClick={complete}>
                      Undo
                    </button>
                  </>
                ) : (
                  <button className="primary" onClick={complete}>
                    <Check size={16} />
                    {reading ? "Log reading session" : "Mark as done"}
                  </button>
                ))}
              {!reading && upNext !== undefined && (
                <button className="link advance" onClick={() => open(upNext)}>
                  Next:{" "}
                  {levels[path][level].sessions[indices.indexOf(upNext)].name}
                  <ChevronRight size={16} aria-hidden />
                </button>
              )}
              {booked && !reading && (
                <button className="link" onClick={() => nextWeek()}>
                  Next week <ChevronRight size={16} />
                </button>
              )}
              {(reading ? !read : testReady || (ready && !last)) && (
                <button
                  className="link advance"
                  onClick={() => confirm.current?.showModal()}
                >
                  {reading
                    ? "Finish book"
                    : testReady
                      ? "MAX test"
                      : "Level up"}
                  <ArrowUp size={15} />
                </button>
              )}
            </>
          )}
        </div>
        {keep && entry.done && (
          <p className="keep">
            Saved only in this browser, which may clear it.{" "}
            <button onClick={keep}>Create an account to keep it</button>
          </p>
        )}
        {reading && read && (
          <p>
            <Check size={14} />
            {data.finished ? " All books complete." : " Book finished."}
          </p>
        )}
        {!reading && last && ready && !past && (
          <p>All levels complete. Repeat at your own pace.</p>
        )}
      </>
      {path === "Strength" && (
        <MaxDialog
          key={preference + String(testReady)}
          dialog={testReady ? confirm : records}
          ready={testReady}
          data={data}
          save={save}
        />
      )}
      {!past && (reading ? !read : ready && !last) && (
        <dialog ref={confirm} aria-label={reading ? "Finish book" : "Level up"}>
          <div className="sheet confirm">
            <p>
              {reading
                ? "Mark “" + book.name + "” as finished?"
                : path === "Strength"
                  ? "Can you finish the regular workout sets with good form and two reps to spare?"
                  : "Can you move between poses with control and steady breathing?"}
              {!reading &&
                " Next up is " +
                  (path === "Strength" ? programs[preference] : items)[
                    current + 1
                  ].name +
                  "."}
            </p>
            <div className="actions">
              <button className="primary" onClick={advance}>
                {reading
                  ? "Mark finished"
                  : "Advance to level " + (current + 2)}
              </button>
              <button className="link" onClick={() => confirm.current?.close()}>
                Cancel
              </button>
            </div>
          </div>
        </dialog>
      )}
    </motion.section>
  )
}
