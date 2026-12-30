import {
  StrengthPicker,
  SessionHeading,
  BellPractice,
  StrengthGuide,
  Ladder,
  RestClock,
} from "./strength-controls"
import { Movement, Finish } from "./movement"
import { Demo } from "./demo"
import { MaxDialog } from "./max-test"
import { useState, useRef, type RefObject } from "react"
import { motion } from "motion/react"
import {
  Check,
  LockKeyhole,
  ImageIcon,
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
} from "./planner"

type Props = {
  confirmation: RefObject<HTMLDialogElement | null>
  path: Path
  weekKey: string
  start: Date
  slot: number
  level: number
  data: Progress
  save: (data: Progress) => void
  open: (index: number, level?: number, updated?: Progress) => void
  nextWeek: () => void
}

export function PracticeView({
  path,
  weekKey,
  start,
  slot,
  level,
  data,
  save,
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
  const entry =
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
  const [expanded, setExpanded] = useState<number | null>(null)
  const [library, setLibrary] = useState(false)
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
  const read = data.read.includes(level)
  const nextSlot = firstSlot(data, week, path)
  const count = done.filter(Boolean).length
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
  function checkMove(name: string, i: number) {
    return (
      !preview && (
        <button
          className="check"
          disabled={entry.done}
          aria-pressed={entry.done || entry.checked.includes(i)}
          aria-label={name}
          onClick={() =>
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
    open(
      firstSlot(next, week, path),
      reading ? currentBook(next) : next.level[path],
      next
    )
  }
  function showLevel(index: number) {
    setLibrary(false)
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
      <div className="browse">
        <span>
          {reading
            ? "Set " + (Math.floor(level / 3) + 1) + " / " + items.length / 3
            : "Level " + (level + 1) + " / " + items.length}
          {past ? " · Review" : ""}
        </span>
        <span className="tally">
          {count} / 3 {reading ? "books" : "branches"}
        </span>
        <button
          className="library"
          aria-expanded={library}
          onClick={() => setLibrary(!library)}
        >
          {library ? "Close list" : reading ? "Book list" : "Level list"}
        </button>
      </div>
      {library ? (
        <>
          {items.map((b, i) => (
            <button
              className="book-row"
              key={b.name}
              disabled={!unlocked(data, path, i)}
              onClick={() => showLevel(i)}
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
                    : "Tier " + (Math.floor(i / 3) + 1) + " · " + difficulty(i)}
                  {path === "Strength" && milestone(i) && " · MAX test"}
                </small>
              </span>
              {unlocked(data, path, i) ? (
                <ChevronRight size={16} />
              ) : (
                <LockKeyhole size={15} />
              )}
            </button>
          ))}
        </>
      ) : (
        <>
          {path === "Strength" && (
            <>
              <StrengthPicker
                mode={preference}
                select={(m) => {
                  if (m === preference) return
                  setExpanded(null)
                  save({ ...data, strengthMode: m })
                }}
              />
              <p className="program-caption" aria-live="polite">
                {legacy
                  ? "Saved kettlebell routine · Original exercises."
                  : mode !== preference
                    ? "Logged with " +
                      mode +
                      ". " +
                      preference +
                      " applies to open sessions."
                    : modeDescriptions[mode]}
              </p>
            </>
          )}
          {path === "Strength" ? (
            <div className="level-title">
              <h2>{items[level].name}</h2>
              <button
                className="link"
                onClick={() =>
                  (testReady ? confirm : records).current?.showModal()
                }
              >
                MAX records
              </button>
            </div>
          ) : (
            <h2>{items[level].name}</h2>
          )}
          <div className="dates">
            {indices.map((i, n) => (
              <button
                key={i}
                aria-pressed={i === slot}
                onClick={() => open(i, level)}
              >
                <span>
                  {week.entries[i]?.done && week.entries[i].level === level && (
                    <Check size={14} />
                  )}
                  {days[i].slice(0, 3)}, {dateText(shift(start, i))}
                </span>
                {path !== "Books" && (
                  <small>{levels[path][level].sessions[n].name}</small>
                )}
              </button>
            ))}
          </div>
          {plan ? (
            <>
              {path === "Strength" && !legacy ? (
                <SessionHeading key={mode} plan={plan} level={level} />
              ) : (
                <h3>
                  {plan.name}{" "}
                  <small className="difficulty">{difficulty(level)}</small>
                </h3>
              )}
              {plan.rounds && (
                <div className="circuit">
                  {plan.rounds} rounds · Check each exercise after the final
                  round
                </div>
              )}
              <p>{plan.guide}</p>
              {plan.ladder && (
                <Ladder rungs={plan.ladder} sides={mode === "Kettlebell"} />
              )}
              {path === "Strength" && (
                <Movement name={plan.name} level={level} />
              )}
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
                {plan.moves.map(([name, dose, tip, demo], i) => {
                  const swap =
                    "lift" in demo ? alternatives[demo.lift] : undefined
                  return (
                    <div key={name}>
                      {checkMove(name, i)}
                      <details
                        name="exercise"
                        onToggle={(e) => {
                          const shown = e.currentTarget.open
                          setExpanded((previous) =>
                            shown ? i : previous === i ? null : previous
                          )
                        }}
                      >
                        <summary>
                          <ImageIcon
                            className="watch"
                            size={16}
                            aria-label="Show photos"
                          />
                          {name}
                          <span>{dose}</span>
                          <ChevronDown size={16} />
                        </summary>
                        {expanded === i && <Demo guide={demo} name={name} />}
                        <p>{tip}</p>
                        {swap && expanded === i && (
                          <details className="swap">
                            <summary>
                              Alternative · {lifts[swap[0]][0]} · {swap[1]}
                              <ChevronDown size={16} />
                            </summary>
                            <Demo
                              guide={{ lift: swap[0] }}
                              name={lifts[swap[0]][0]}
                            />
                            <p>{lifts[swap[0]][1]}</p>
                          </details>
                        )}
                      </details>
                    </div>
                  )
                })}
              </div>
              {path === "Strength" ? (
                <>
                  {!preview && !entry.done && (
                    <RestClock key={mode} circuit={!!plan.rounds} />
                  )}
                  <Finish name={plan.name} level={level} mode={mode} />
                  <StrengthGuide mode={mode} />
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
                  <a
                    href="https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Yoga safety guidance <ExternalLink size={12} />
                  </a>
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
                      {reading ? "Log reading session" : "Complete session"}
                    </button>
                  ))}
                {booked && !reading && (
                  <button className="link" onClick={nextWeek}>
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
          {!past && !ready && !testReady && (
            <p className="gate-hint">
              <LockKeyhole size={14} />{" "}
              {reading
                ? "Finish all three books in any order."
                : due
                  ? "Complete all three branches to unlock the MAX test."
                  : "Complete all three branches in any order."}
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
      )}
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
