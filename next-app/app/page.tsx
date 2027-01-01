"use client"

import { useEffect, useEffectEvent, useState, useRef } from "react"
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
} from "motion/react"
import { ChevronLeft, ChevronRight, LockKeyhole } from "lucide-react"
import { useSwipe } from "./use-swipe"
import { AccountMenu, type AccountHandle } from "./account"
import { useProgress } from "./use-progress"
import { CalendarDialog } from "./calendar"
import {
  Ascent,
  isAscent,
  momentOf,
  MomentBanner,
  Working,
  type Moment,
} from "./effects"
import { Journal } from "./journal"
import { Hud, Knot, Footer } from "./hud"
import {
  books,
  levels,
  paths,
  programs,
  modeDescriptions,
  type Path,
} from "./plans"
import { BranchTree, Constellation, Night } from "./sky"
import { PracticeView } from "./practice"
import {
  dateKey,
  currentBook,
  groupStart,
  unlocked,
  earnedStars,
  needsTest,
  nextBranch,
  branchesDone,
  gained,
  planFor,
  type Progress,
} from "./planner"

type Focus = { path: Path; branch: number; level: number }
// Remembers the skill last looked at on this device.
const skillKey = "highroad.skill"

// A session, the calendar and the journal add one history entry, so the
// phone's Back gesture returns to the sky instead of leaving the app.
function mark() {
  if (!window.history.state?.highroad)
    window.history.pushState({ highroad: true }, "")
}

function levelOf(data: Progress, path: Path) {
  return path === "Books" ? currentBook(data) : data.level[path]
}

function Orbit({
  side,
  drag,
  children,
}: {
  side: number
  drag: MotionValue<number>
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const rest = useMotionValue(side)
  // The finger's travel adds to the resting place, so the sky follows it.
  const position = useTransform(() => rest.get() + drag.get())
  const x = useTransform(
    position,
    (v) => Math.sin((v * Math.PI * 2) / 3) * 115.47 + "%"
  )
  const z = useTransform(
    position,
    (v) => -73 * (1 - Math.cos((v * Math.PI * 2) / 3))
  )
  const rotateY = useTransform(
    position,
    (v) => -14 * Math.sin((v * Math.PI * 2) / 3)
  )
  const opacity = useTransform(position, (v) =>
    Math.min(1, Math.max(0, 1.58 + 1.56 * Math.cos((v * Math.PI * 2) / 3)))
  )
  useEffect(() => {
    const current = rest.get()
    const nearest = side + 3 * Math.round((current - side) / 3)
    const controller = animate(rest, nearest, {
      duration: reduced ? 0 : 0.72,
      ease: [0.28, 0.6, 0.16, 1],
    })
    return () => controller.stop()
  }, [rest, side, reduced])
  return (
    <motion.section
      className={"path " + (side ? "neighbor" : "featured")}
      style={{ x, z, rotateY, opacity }}
    >
      {children}
    </motion.section>
  )
}

export default function Page() {
  const confirmation = useRef<HTMLDialogElement>(null)
  const state = useProgress()
  const { data } = state
  const [moment, setMoment] = useState<Moment | null>(null)
  // The star reached last. It flares up when the sky is next shown.
  const [kindled, setKindled] = useState<{ path: Path; level: number } | null>(
    null
  )
  function save(next: Progress) {
    const gain = gained(data, next)
    if (gain) {
      setMoment(momentOf(gain, data, next, today))
      if (gain.kind === "level" || gain.kind === "book")
        setKindled({ path: gain.path, level: gain.level })
    } else setMoment(null)
    state.save(next)
  }
  const menu = useRef<AccountHandle>(null)
  const [today, setToday] = useState("")

  const [center, setCenter] = useState<Path | null>(null)
  const [calendar, setCalendar] = useState(false)
  const [journal, setJournal] = useState(false)
  const [lock, setLock] = useState<{ path: Path; level: number } | null>(null)
  const [focus, setFocus] = useState<Focus | null>(null)
  useEffect(() => {
    // Keeps the app on this device, so it opens without a connection.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {})
  }, [])
  useEffect(() => {
    function tick() {
      setToday(dateKey(new Date()))
    }
    function begin() {
      let last: string | null = null
      try {
        last = localStorage.getItem(skillKey)
      } catch {}
      setCenter(paths.find((p) => p === last) ?? "Strength")
      tick()
    }
    begin()
    const timer = setInterval(tick, 30000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    // A scene stays until it is closed.
    if (!moment || isAscent(moment)) return
    const time = moment.gain.kind === "session" ? 3400 : 5200
    const timeout = setTimeout(() => setMoment(null), time)
    return () => clearTimeout(timeout)
  }, [moment])
  useEffect(() => {
    if (!kindled || focus) return
    const timeout = setTimeout(() => setKindled(null), 3000)
    return () => clearTimeout(timeout)
  }, [kindled, focus])
  useEffect(() => {
    if (!lock) return
    const timeout = setTimeout(() => setLock(null), 3500)
    return () => clearTimeout(timeout)
  }, [lock])
  const path = focus?.path
  const branch = focus?.branch ?? 1
  function enter(next: Focus) {
    mark()
    setFocus(next)
  }
  function closeRecords() {
    // Inside a session the entry belongs to the session.
    if (!focus && window.history.state?.highroad) window.history.back()
    setCalendar(false)
    setJournal(false)
  }
  function home() {
    if (focus && window.history.state?.highroad) window.history.back()
    setFocus(null)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    function back() {
      if (window.history.state?.highroad) return
      setFocus(null)
      setCalendar(false)
      setJournal(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])
  function open(
    p: Path,
    level = levelOf(data, p),
    star?: number,
    updated = data
  ) {
    if (
      !today ||
      state.status === "loading" ||
      state.status === "failed" ||
      !unlocked(updated, p, level)
    )
      return
    const next =
      p === "Books" ? level % 3 : (star ?? nextBranch(updated, p).branch)
    setLock(null)
    setCenter(p)
    enter({ path: p, level, branch: next })
    if (
      !focus ||
      updated !== data ||
      (focus.level !== level &&
        (path !== "Books" || groupStart(level) !== groupStart(focus.level))) ||
      path !== p
    )
      window.scrollTo(0, 0)
  }
  function selectBranch(n: number) {
    if (!focus) return
    if (focus.path === "Books") open("Books", groupStart(focus.level) + n)
    else open(focus.path, focus.level, n)
  }
  // The sky opens on the skill last looked at.
  const active = path || center || "Strength"
  useEffect(() => {
    if (!today) return
    try {
      localStorage.setItem(skillKey, active)
    } catch {}
  }, [active, today])
  const nextLevel = levelOf(data, active)
  const { branch: nextStar, resumed } = nextBranch(data, active)
  const nextName =
    planFor(active, nextStar, nextLevel, data.strengthMode)?.name ??
    books[nextLevel].name
  const earned = branchesDone(data, active, nextLevel).every(Boolean)
  const index = paths.indexOf(active)
  function turn(step: number) {
    setLock(null)
    setCenter(paths[(index + 3 + step) % 3])
  }
  const reduced = useReducedMotion()
  const drag = useMotionValue(0)
  const swipeSky = useSwipe(turn, {
    onDrag(dx) {
      if (dx && !reduced)
        drag.set(Math.max(-0.9, Math.min(0.9, dx / (window.innerWidth * 0.6))))
      else
        animate(drag, 0, {
          duration: reduced ? 0 : 0.4,
          ease: [0.28, 0.6, 0.16, 1],
        })
    },
  })
  const detail = useRef<HTMLElement>(null)
  const swipeSession = useSwipe((step) => {
    selectBranch((branch + step + 3) % 3)
    // Start the new session at its top when the old one was scrolled.
    const top = detail.current
      ?.querySelector(".routine")
      ?.getBoundingClientRect().top
    if (top !== undefined && top < 0) window.scrollBy(0, top - 12)
  })
  const escape = useEffectEvent(home)
  useEffect(() => {
    if (calendar || state.status === "loading" || state.status === "failed")
      return
    function navigate(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector("dialog[open]")
      )
        return
      if (e.key === "Escape") escape()
      if (
        e.target instanceof Element &&
        e.target.closest(".demo,input,select,textarea")
      )
        return
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (focus && !e.shiftKey) return
        e.preventDefault()
        const step = e.key === "ArrowLeft" ? -1 : 1
        if (focus) {
          const n = (branch + step + 3) % 3
          setFocus({
            ...focus,
            branch: n,
            level:
              focus.path === "Books"
                ? groupStart(focus.level) + n
                : focus.level,
          })
        } else setCenter(paths[(index + 3 + step) % 3])
      }
      if (e.key === "Enter" && !focus && today && e.target === document.body)
        enter({ path: active, level: nextLevel, branch: nextStar })
    }
    window.addEventListener("keydown", navigate)
    return () => window.removeEventListener("keydown", navigate)
  }, [
    calendar,
    focus,
    active,
    index,
    today,
    nextLevel,
    nextStar,
    branch,
    state.status,
  ])
  const action =
    active === "Books"
      ? (data.finished ? "Review " : "Read ") + nextName
      : earned
        ? needsTest(data, active, nextLevel)
          ? "Take the MAX test"
          : nextLevel < levels[active].length - 1
            ? "Level up to " + (nextLevel + 2)
            : "Start " + nextName
        : (resumed ? "Continue " : "Start ") + nextName
  const description = {
    Strength: modeDescriptions[data.strengthMode ?? "Kettlebell"],
    Yoga: "Practice Hatha, slow Vinyasa and gentle Yin poses.",
    Books:
      "Explore spiritual classics, Russian literature and contemporary fiction.",
  }
  const loading = !today || state.status === "loading"
  // Numbers and skills wait for the real progress.
  const unknown = loading || state.status === "failed"
  return (
    <MotionConfig reducedMotion="user">
      <MomentBanner moment={moment} data={data} />
      {/* The page is built before this device's last skill and date are known. The
          skills wait for them, so the sky opens in place instead of gliding. */}
      <div
        className={
          "app " + (today ? active : "waiting") + (focus ? " detailed" : "")
        }
        inert={loading}
        data-gain={moment?.gain.path}
      >
        <Night path={active} branch={branch} selected={focus?.level} />
        <Hud
          {...{ today, data, unknown }}
          back={focus ? home : undefined}
          openCalendar={() => {
            mark()
            setCalendar(true)
          }}
        />
        {!focus && (
          <nav className="shelf" aria-label="Records">
            <button
              disabled={unknown}
              onClick={() => {
                mark()
                setJournal(true)
              }}
            >
              Journal
            </button>
          </nav>
        )}
        <AccountMenu state={state} ref={menu} />
        {focus && path ? (
          <main className="detail" ref={detail} {...swipeSession}>
            <section className="tree" aria-label={path + " levels"}>
              <BranchTree
                key={
                  path +
                  "-" +
                  (path === "Books" ? groupStart(focus.level) : focus.level)
                }
                path={path}
                data={data}
                level={focus.level}
                branch={branch}
                kindled={
                  moment?.gain.kind === "session" &&
                  moment.gain.lit &&
                  moment.gain.path === path
                    ? moment.gain.branch
                    : undefined
                }
                choose={selectBranch}
                onReady={() => confirmation.current?.showModal()}
              />
            </section>
            <PracticeView
              key={path + branch + "-" + focus.level}
              {...focus}
              today={today}
              confirmation={confirmation}
              data={data}
              save={save}
              keep={
                state.status === "guest"
                  ? () => menu.current?.signup()
                  : undefined
              }
              open={(level, star, updated) => open(path, level, star, updated)}
            />
          </main>
        ) : (
          <main className="overview" {...swipeSky}>
            <section className="paths" aria-label="Choose a skill">
              {!unknown &&
                paths.map((p, i) => {
                  const side = ((i - index + 4) % 3) - 1
                  const current = data.level[p]
                  return (
                    <Orbit key={p} side={side} drag={drag}>
                      <Constellation
                        path={p}
                        side={side}
                        data={data}
                        kindled={
                          kindled?.path === p ? kindled.level : undefined
                        }
                        choose={(n) =>
                          side
                            ? setCenter(p)
                            : unlocked(data, p, n)
                              ? open(p, n)
                              : setLock({ path: p, level: n })
                        }
                      />
                      <button
                        className="identity"
                        aria-label={
                          (side ? "Select " : "Open ") +
                          p +
                          ", Level " +
                          (current + 1)
                        }
                        onClick={() => (side ? setCenter(p) : open(p))}
                      >
                        <span className="skill">
                          {p} <b>{current + 1}</b>
                        </span>
                        <span className="rank-track">
                          <span>
                            <i
                              style={{
                                width:
                                  (100 * earnedStars(data, p)) /
                                    levels[p].length +
                                  "%",
                              }}
                            />
                          </span>
                        </span>
                      </button>
                    </Orbit>
                  )
                })}
              <button
                className="turn prev"
                onClick={() => turn(-1)}
                aria-label="Previous skill"
              >
                <ChevronLeft />
              </button>
              <button
                className="turn next"
                onClick={() => turn(1)}
                aria-label="Next skill"
              >
                <ChevronRight />
              </button>
            </section>
            {unknown && (
              <div className="explain seeking">
                {state.status === "failed" ? (
                  <button className="begin" onClick={state.reload}>
                    <Knot />
                    <span>Try again</span>
                    <Knot />
                  </button>
                ) : (
                  <button className="begin" disabled>
                    <Knot />
                    <Working>Loading progress</Working>
                    <Knot />
                  </button>
                )}
              </div>
            )}
            {!unknown && (
              <motion.div
                key={active}
                className="explain"
                aria-live="polite"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
              >
                {lock?.path === active ? (
                  <p className="sealed" key={lock.level}>
                    <LockKeyhole size={15} aria-hidden />{" "}
                    {
                      (active === "Strength"
                        ? programs[data.strengthMode ?? "Kettlebell"]
                        : levels[active])[lock.level].name
                    }{" "}
                    is locked.{" "}
                    {active === "Books"
                      ? "Finish the current three books first."
                      : needsTest(data, active, data.level[active])
                        ? "Finish the three sessions and the MAX test first."
                        : "Finish the three sessions of level " +
                          (data.level[active] + 1) +
                          " first."}
                  </p>
                ) : (
                  <p>{description[active]}</p>
                )}
                <button
                  className={"begin" + (action.length > 21 ? " long" : "")}
                  onClick={() => open(active)}
                >
                  <Knot />
                  <span>{action}</span>
                  <Knot />
                </button>
              </motion.div>
            )}
          </main>
        )}
        <Footer
          data={data}
          unknown={unknown}
          active={today ? active : undefined}
          go={(p) => {
            setLock(null)
            if (focus) open(p)
            else setCenter(p)
          }}
        />
        {calendar && today && (
          <CalendarDialog data={data} today={today} close={closeRecords} />
        )}
        {moment && isAscent(moment) && (
          <Ascent
            key={moment.id}
            {...{ moment, data }}
            openJournal={() => {
              mark()
              setMoment(null)
              setJournal(true)
            }}
            close={() => setMoment(null)}
          />
        )}
        {journal && !unknown && <Journal data={data} close={closeRecords} />}
      </div>
    </MotionConfig>
  )
}
