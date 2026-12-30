"use client"

import { useEffect, useState, useRef } from "react"
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { AccountMenu, useProgress } from "./account"
import { Hud, Footer, WeekView } from "./hud"
import {
  days,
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
} from "./planner"

type Focus = { slot: number; level: number }

function Orbit({
  side,
  children,
}: {
  side: number
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const position = useMotionValue(side)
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
    const current = position.get()
    const nearest = side + 3 * Math.round((current - side) / 3)
    const controller = animate(position, nearest, {
      duration: reduced ? 0 : 0.72,
      ease: [0.28, 0.6, 0.16, 1],
    })
    return () => controller.stop()
  }, [position, side, reduced])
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
  const [today, setToday] = useState("")

  const [center, setCenter] = useState<Path>("Strength")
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
  const path = focus && week.order[focus.slot]
  const branch =
    focus && path
      ? path === "Books"
        ? focus.level % 3
        : slots(week, path).indexOf(focus.slot)
      : 1
  function home() {
    setFocus(null)
    window.scrollTo(0, 0)
  }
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
    setFocus({ slot, level })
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
    open(firstSlot(data, week, p), level)
  }
  function selectBranch(n: number) {
    if (!focus || !path) return
    if (path === "Books") open(focus.slot, groupStart(focus.level) + n)
    else open(slots(week, path)[n], focus.level)
  }
  const active = path || center
  const sessionDays = slots(week, active)
    .map((i) => days[i])
    .join(", ")
  const index = paths.indexOf(active)
  function turn(step: number) {
    setCenter(paths[(index + 3 + step) % 3])
  }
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
      if (e.key === "Escape") home()
      if (e.target instanceof Element && e.target.closest(".demo")) return
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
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
        setFocus({
          slot: firstSlot(data, week, active),
          level: active === "Books" ? currentBook(data) : data.level[active],
        })
      }
    }
    window.addEventListener("keydown", navigate)
    return () => window.removeEventListener("keydown", navigate)
  }, [calendar, focus, active, index, week, data, branch, state.status])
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
          {...{ start, week, data, offset }}
          back={focus ? home : undefined}
          openWeek={() => setCalendar(true)}
        />
        <AccountMenu state={state} />
        {focus && path ? (
          <main className="detail">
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
                choose={selectBranch}
                onReady={() => confirmation.current?.showModal()}
              />
              <button
                className="current-rank"
                onClick={() => choose(path)}
                title="Return to your current level"
              >
                <span>{path}</span> <b>{data.level[path] + 1}</b>
              </button>
            </section>
            <PracticeView
              key={key + path + focus.slot + "-" + focus.level}
              path={path}
              weekKey={key}
              confirmation={confirmation}
              start={start}
              data={data}
              save={save}
              {...focus}
              open={open}
              nextWeek={() => {
                const next = getWeek(data, dateKey(shift(start, 7)))
                setOffset(offset + 1)
                setFocus({
                  slot: firstSlot(data, next, path),
                  level:
                    path === "Books" ? currentBook(data) : data.level[path],
                })
                window.scrollTo(0, 0)
              }}
            />
          </main>
        ) : (
          <main
            className="overview"
            inert={state.status === "loading" || state.status === "failed"}
          >
            <section className="paths" aria-label="Choose a skill">
              {paths.map((p, i) => {
                const side = ((i - index + 4) % 3) - 1
                const current = data.level[p]
                return (
                  <Orbit key={p} side={side}>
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
              <button onClick={() => choose(active)}>
                {lock?.path === active ? (
                  <>
                    {" "}
                    {
                      (active === "Strength"
                        ? programs[data.strengthMode ?? "Kettlebell"]
                        : levels[active])[lock.level].name
                    }{" "}
                    · Locked
                    <br />
                    {active === "Books"
                      ? "Finish the current set of three books."
                      : needsTest(data, active, data.level[active])
                        ? "Complete all three branches and the MAX test first."
                        : "Complete all three branches of level " +
                          (data.level[active] + 1) +
                          " first."}
                  </>
                ) : (
                  <>
                    {description[active]}
                    <br />
                    {sessionDays}
                  </>
                )}
              </button>
            </motion.div>
          </main>
        )}
        <Footer week={week} go={(p) => choose(p)} />
        {calendar && (
          <WeekView
            {...{ week, data, today, start, open }}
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
