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
import { resumeStrength } from "./sets"
import { AccountMenu, useProgress, type AccountHandle } from "./account"
import { Hud, Knot, Footer, WeekView } from "./hud"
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
  monday,
  shift,
  getWeek,
  slots,
  firstSlot,
  currentBook,
  scheduledLevel,
  groupStart,
  unlocked,
  earnedStars,
  needsTest,
  weekday,
  branchesDone,
  sessionAt,
} from "./planner"

type Focus = { slot: number; level: number }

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
  const { data, save } = state
  const menu = useRef<AccountHandle>(null)
  const [today, setToday] = useState("")

  const [center, setCenter] = useState<Path | null>(null)
  const [calendar, setCalendar] = useState(false)
  const [lock, setLock] = useState<{ path: Path; level: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [focus, setFocus] = useState<Focus | null>(null)
  useEffect(() => {
    function tick() {
      setToday(dateKey(new Date()))
    }
    tick()
    const timer = setInterval(tick, 30000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!lock) return
    const timeout = setTimeout(() => setLock(null), 3500)
    return () => clearTimeout(timeout)
  }, [lock])
  const start = shift(
    monday(new Date((today || "2026-01-05") + "T12:00:00")),
    offset * 7
  )
  const key = dateKey(start)
  const week = getWeek(data, key)
  // Only the current week has a today.
  const day =
    today && !offset ? weekday(new Date(today + "T12:00:00")) : undefined
  const path = focus && week.order[focus.slot]
  const branch =
    focus && path
      ? path === "Books"
        ? focus.level % 3
        : slots(week, path).indexOf(focus.slot)
      : 1
  // A session adds one history entry, so the phone's Back gesture returns to
  // the sky instead of leaving the app.
  function enter(next: Focus) {
    if (!window.history.state?.highroad)
      window.history.pushState({ highroad: true }, "")
    setFocus(next)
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
      window.scrollTo(0, 0)
    }
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])
  function open(
    slot: number,
    level = scheduledLevel(data, week, slot),
    updated = data
  ) {
    if (
      state.status === "loading" ||
      state.status === "failed" ||
      !unlocked(updated, week.order[slot], level)
    )
      return
    setLock(null)
    setCalendar(false)
    setCenter(week.order[slot])
    enter({ slot, level })
    if (
      !focus ||
      updated !== data ||
      (focus.level !== level &&
        (path !== "Books" || groupStart(level) !== groupStart(focus.level))) ||
      path !== week.order[slot] ||
      calendar
    )
      window.scrollTo(0, 0)
  }
  function choose(
    p: Path,
    level = p === "Books" ? currentBook(data) : data.level[p]
  ) {
    open(firstSlot(data, week, p, day), level)
  }
  function selectBranch(n: number) {
    if (!focus || !path) return
    if (path === "Books") open(focus.slot, groupStart(focus.level) + n)
    else open(slots(week, path)[n], focus.level)
  }
  // The sky opens on today's skill until another is chosen.
  const active =
    path ||
    center ||
    (today ? week.order[weekday(new Date(today + "T12:00:00"))] : "Strength")
  const nextSlot = firstSlot(data, week, active, day)
  const nextLevel = active === "Books" ? currentBook(data) : data.level[active]
  const nextPlan = sessionAt(week, nextSlot, nextLevel, data.strengthMode)
  const nextName = nextPlan?.name ?? books[nextLevel].name
  const logged = slots(week, active).every((i) => week.entries[i]?.done)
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
          setFocus(
            active === "Books"
              ? { ...focus, level: groupStart(focus.level) + n }
              : { ...focus, slot: slots(week, active)[n] }
          )
        } else setCenter(paths[(index + 3 + step) % 3])
      }
      if (e.key === "Enter" && !focus && e.target === document.body) {
        enter({
          slot: firstSlot(data, week, active, day),
          level: active === "Books" ? currentBook(data) : data.level[active],
        })
      }
    }
    window.addEventListener("keydown", navigate)
    return () => window.removeEventListener("keydown", navigate)
  }, [calendar, focus, active, index, week, data, day, branch, state.status])
  const resume =
    active === "Strength" && !focus && !offset
      ? resumeStrength(data)
      : undefined
  const action = resume
    ? "Continue " + resume.name
    : active !== "Books" && earned
      ? needsTest(data, active, nextLevel)
        ? "Take the MAX test"
        : nextLevel < levels[active].length - 1
          ? "Level up to " + (nextLevel + 2)
          : "Review " + active
      : active === "Books"
        ? (data.finished ? "Review " : "Read ") + nextName
        : (logged ? "Review " : "Start ") + nextName
  const description = {
    Strength: modeDescriptions[data.strengthMode ?? "Kettlebell"],
    Yoga: "Practice Hatha, slow Vinyasa and gentle Yin poses.",
    Books:
      "Explore spiritual classics, Russian literature and contemporary fiction.",
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className={"app " + active + (focus ? " detailed" : "")}>
        <Night path={active} branch={branch} selected={focus?.level} />
        <Hud
          {...{ start, week, data }}
          back={focus ? home : undefined}
          openWeek={() => setCalendar(true)}
        />
        <AccountMenu state={state} ref={menu} />
        {focus && path ? (
          <main className="detail" ref={detail} {...swipeSession}>
            <section className="tree" aria-label={path + " levels"}>
              <BranchTree
                week={week}
                key={
                  path +
                  "-" +
                  (path === "Books" ? groupStart(focus.level) : focus.level)
                }
                path={path}
                data={data}
                level={focus.level}
                branch={branch}
                choose={selectBranch}
                onReady={() => confirmation.current?.showModal()}
              />
            </section>
            <PracticeView
              key={key + path + focus.slot + "-" + focus.level}
              path={path}
              weekKey={key}
              confirmation={confirmation}
              start={start}
              data={data}
              save={save}
              keep={
                state.status === "guest"
                  ? () => menu.current?.signup()
                  : undefined
              }
              {...focus}
              open={open}
              nextWeek={(updated = data) => {
                let ahead = 1
                let next = getWeek(updated, dateKey(shift(start, 7)))
                while (slots(next, path).every((i) => next.entries[i]?.done)) {
                  ahead++
                  next = getWeek(updated, dateKey(shift(start, ahead * 7)))
                }
                setOffset(offset + ahead)
                setFocus({
                  slot: firstSlot(updated, next, path),
                  level:
                    path === "Books"
                      ? currentBook(updated)
                      : updated.level[path],
                })
                window.scrollTo(0, 0)
              }}
            />
          </main>
        ) : (
          <main
            className="overview"
            {...swipeSky}
            inert={state.status === "loading" || state.status === "failed"}
          >
            <section className="paths" aria-label="Choose a skill">
              {paths.map((p, i) => {
                const side = ((i - index + 4) % 3) - 1
                const current = data.level[p]
                return (
                  <Orbit key={p} side={side} drag={drag}>
                    <Constellation
                      path={p}
                      side={side}
                      data={data}
                      choose={(n) =>
                        side
                          ? setCenter(p)
                          : unlocked(data, p, n)
                            ? choose(p, n)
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
                      onClick={() => (side ? setCenter(p) : choose(p))}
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
            <motion.div
              key={active}
              className="explain"
              aria-live="polite"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              {lock?.path === active ? (
                <p>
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
                onClick={() => {
                  if (!resume) return choose(active)
                  const weeks = Math.round(
                    (new Date(resume.date + "T12:00:00").getTime() -
                      start.getTime()) /
                      604800000
                  )
                  setOffset(weeks)
                  enter({ slot: resume.slot, level: data.level.Strength })
                  window.scrollTo(0, 0)
                }}
              >
                <Knot />
                <span>{action}</span>
                <Knot />
              </button>
            </motion.div>
          </main>
        )}
        <Footer
          week={week}
          active={active}
          go={(p) => {
            setLock(null)
            if (focus) choose(p)
            else setCenter(p)
          }}
        />
        {calendar && (
          <WeekView
            {...{ week, data, today, start, open, offset }}
            close={() => setCalendar(false)}
            move={(n) => {
              setOffset(n ? offset + n : 0)
              home()
            }}
          />
        )}
      </div>
    </MotionConfig>
  )
}
