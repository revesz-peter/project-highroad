import { motion, useReducedMotion, animate } from "motion/react"
import { useEffect, useRef } from "react"
import { Check, LockKeyhole } from "lucide-react"
import { levels, programs, type Path } from "./plans"
import {
  branchesDone,
  sessionFor,
  workoutEntry,
  groupStart,
  unlocked,
  type Progress,
  currentBook,
  milestone,
  needsTest,
} from "./planner"
import { maps, project, hitRegions } from "./maps"
import { approach } from "./sets"
import { Burst } from "./effects"
import { Sigil } from "./sigils"

const glide = { duration: 0.58, ease: [0.23, 0.65, 0.25, 1] as const }
export function Constellation({
  path,
  data,
  side,
  kindled,
  choose,
}: {
  path: Path
  data: Progress
  side: number
  // A star that was just reached.
  kindled?: number
  choose: (index: number) => void
}) {
  const { points, links } = maps[path]
  const items =
    path === "Strength"
      ? programs[data.strengthMode ?? "Kettlebell"]
      : levels[path]
  const reduced = useReducedMotion()
  const active = path === "Books" ? currentBook(data) : data.level[path]
  const earned = (n: number) =>
    path === "Books" ? data.read.includes(n) : n <= active
  const coords = points.map((point) => project(point, 0.32 * side, 0, 1))
  const edges = links.flatMap((link) =>
    link.slice(1).map((b, i) => [link[i], b])
  )
  const transition = reduced ? { duration: 0 } : glide
  return (
    <motion.div
      className="map"
      aria-hidden={!!side}
      layoutId={"map" + path}
      transition={transition}
    >
      <button
        className="plane"
        aria-label={(side ? "Select " : "Open ") + path}
        onClick={() => choose(active)}
        tabIndex={side ? -1 : 0}
      />
      <svg className="traces" viewBox="0 0 320 270" aria-hidden>
        <Sigil path={path} />
        <defs>
          <g id={path + "far"}>
            {edges.map(([a, b]) => (
              <motion.line
                key={a + "-" + b}
                // Later stars stay in the background until they are earned.
                opacity={Math.max(a, b) >= 18 ? 0.3 : 1}
                initial={false}
                animate={{
                  x1: coords[a][0],
                  y1: coords[a][1],
                  x2: coords[b][0],
                  y2: coords[b][1],
                }}
                transition={transition}
              />
            ))}
          </g>
        </defs>
        <use href={"#" + path + "far"} className="wires" />
        <use href={"#" + path + "far"} className="wires core" />
        {edges
          .filter(([a, b]) => earned(a) && earned(b))
          .map(([a, b]) => (
            <motion.line
              className={
                "charged" +
                (kindled === Math.max(a, b) && !side ? " igniting" : "")
              }
              pathLength={1}
              key={a + "-" + b}
              initial={false}
              animate={{
                x1: coords[a][0],
                y1: coords[a][1],
                x2: coords[b][0],
                y2: coords[b][1],
              }}
              transition={transition}
            />
          ))}
      </svg>
      {coords.map(([u, v], i) => {
        const locked = !unlocked(data, path, i)
        const checkpoint = path === "Strength" && milestone(i)
        return (
          <motion.button
            key={i}
            className={
              "node " +
              (i === active ? "active " : "") +
              (earned(i) ? "earned " : "") +
              (locked ? "locked" : "") +
              (points[i][3] >= 0.82 ? " anchor" : i >= 18 ? " distant" : "")
            }
            aria-label={
              path +
              " level " +
              (i + 1) +
              " · " +
              items[i].name +
              (checkpoint ? " · MAX test" : "") +
              (locked ? " · Locked" : "")
            }
            initial={false}
            animate={{ left: u / 3.2 + "%", top: v / 2.7 + "%" }}
            transition={transition}
            onClick={() => choose(i)}
            tabIndex={side || locked ? -1 : 0}
          >
            {!side && (
              <span
                className="hit-area"
                aria-hidden
                style={{ clipPath: hitRegions[path][i] }}
              />
            )}
            <span
              className="spark"
              style={{
                width: points[i][3] + "em",
                animationDelay: -i * 1.72 + "s",
              }}
            />
            {kindled === i && !side && <Burst />}
            {checkpoint && !side && (
              <span className="test-marker" aria-hidden />
            )}
            {!side && (
              <span className="hint">
                {locked ? (
                  <>
                    <LockKeyhole size={13} /> Locked ·{" "}
                  </>
                ) : null}
                {items[i].name}
                {checkpoint && " · MAX"}
              </span>
            )}
          </motion.button>
        )
      })}
    </motion.div>
  )
}

// Three independent routes share a starting point and converge at a gate.
const forks = [
  [54, 138],
  [160, 91],
  [266, 138],
]
export function BranchTree({
  path,
  level,
  branch,
  data,
  kindled,
  choose,
  onReady,
}: {
  onReady: () => void
  // The star lit a moment ago.
  kindled?: number
  path: Path
  level: number
  branch: number
  data: Progress
  choose: (n: number) => void
}) {
  const reduced = useReducedMotion()
  const done = branchesDone(data, path, level)
  const books = path === "Books"
  const mode = data.strengthMode ?? "Kettlebell"
  const partial = books
    ? []
    : [0, 1, 2].map((i) => {
        const entry = sessionFor(data, path, i, level, "")
        if (!entry || done[i]) return 0
        return path === "Yoga"
          ? approach(levels.Yoga[level].sessions[i], entry, mode)
          : approach(
              programs[mode][level].sessions[i],
              workoutEntry(entry, level, mode, i),
              mode
            )
      })
  const stage = books ? Math.floor(level / 3) : level
  const names = books
    ? levels.Books.slice(groupStart(level), groupStart(level) + 3).map((b) =>
        b.author.split(" ").at(-1)!
      )
    : levels[path][level].sessions.map((s) => s.name)
  const last =
    stage === (books ? levels.Books.length / 3 - 1 : levels[path].length - 1)
  const ready = done.every(Boolean)
  const due = needsTest(data, path, level)
  const label = books ? "Set " : "Level "
  const transition = reduced ? { duration: 0 } : glide
  return (
    <motion.div
      className="map fork"
      layoutId={"map" + path}
      transition={transition}
    >
      <motion.div
        className="routes"
        initial={reduced ? false : { z: -105, opacity: 0.25 }}
        animate={{
          z: 0,
          opacity: 1,
          rotateY: reduced ? 0 : (branch - 1) * -5,
          rotateX: reduced ? 0 : branch === 1 ? 4 : -2,
        }}
        transition={transition}
      >
        <svg className="traces" viewBox="0 0 320 270" aria-hidden>
          {forks.map(([x, y], i) => (
            <g key={i}>
              <path d={`M160 222 L${x} ${y} L160 29`} className="thread" />
              <path
                d={`M160 222 L${x} ${y}`}
                className={"thread " + (branch === i ? "lit" : "open")}
              />
              {!!partial[i] && (
                <motion.path
                  className="charged"
                  d={`M160 222 L${x} ${y}`}
                  initial={{ pathLength: reduced ? partial[i] : 0 }}
                  animate={{ pathLength: partial[i] }}
                  transition={transition}
                />
              )}
              {Array.from(
                { length: Math.max(0, Math.floor(stage / 3) - 5) },
                (_, j) => {
                  const fraction = (j + 1) / (Math.floor(stage / 3) - 4)
                  const u = 160 + (x - 160) * fraction,
                    v = 222 + (y - 222) * fraction
                  return (
                    <rect
                      key={j}
                      x={u - 2}
                      y={v - 2}
                      width="4"
                      height="4"
                      transform={`rotate(45 ${u} ${v})`}
                      stroke={
                        done[i] || partial[i] >= fraction
                          ? "#ffd698"
                          : "#c3d6ef"
                      }
                      fill={
                        done[i] || partial[i] >= fraction
                          ? "#fff1c8"
                          : "#152130"
                      }
                    />
                  )
                }
              )}
              {done[i] && (
                <motion.path
                  className="charged"
                  d={`M160 222 L${x} ${y} L160 29`}
                  initial={{ pathLength: reduced ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={transition}
                />
              )}
            </g>
          ))}
        </svg>
        {ready && !books && (!last || due) && level === data.level[path] ? (
          <button
            className="node gate earned"
            style={{ left: "50%", top: 29 / 2.7 + "%" }}
            onClick={onReady}
          >
            <span className="spark" style={{ width: "1em" }} />
            <span className="branch-name">{due ? "MAX test" : "Level up"}</span>
          </button>
        ) : (
          <div
            className="node gate"
            style={{ left: "50%", top: 29 / 2.7 + "%" }}
          >
            {ready ? (
              <span className="spark" style={{ width: "1em" }} />
            ) : (
              <LockKeyhole size={16} />
            )}
            <span className="branch-name">
              {due
                ? "MAX test"
                : last
                  ? ready
                    ? "Complete"
                    : "Finish"
                  : label + (stage + 2)}
            </span>
          </div>
        )}
        {forks.map(([x, y], i) => (
          <button
            key={i}
            className={
              "node fork-star " +
              (i === branch ? "active " : "") +
              (done[i] ? "earned" : "")
            }
            style={{ left: x / 3.2 + "%", top: y / 2.7 + "%" }}
            aria-label={names[i] + (done[i] ? " · Completed" : "")}
            aria-pressed={i === branch}
            onClick={() => choose(i)}
          >
            <span
              className="spark"
              style={{ width: "1em", animationDelay: -i * 1.72 + "s" }}
            />
            {done[i] && <span className="wave" />}
            {kindled === i && <Burst />}
            <span className="branch-name">
              {done[i] && <Check size={14} />}
              {names[i]}
            </span>
          </button>
        ))}
        <div
          className="node earned root-star"
          style={{ left: "50%", top: 222 / 2.7 + "%" }}
        >
          <span className="spark" style={{ width: ".84em" }} />
          <span className="branch-name">
            {label}
            {stage + 1}
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
// Distant points move less than foreground stars as the camera travels toward a level.
export function Night({
  path,
  selected,
  branch = 1,
}: {
  path: Path
  selected?: number
  branch?: number
}) {
  const reduced = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const camera = useRef([0, 0, 0, 0])
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!
    let seed = 81256
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const dust = Array.from({ length: 3400 }, () => [
      random() - 0.5,
      random() - 0.5,
      random(),
      random() ** 6,
    ])
    let speed = 0
    function render() {
      const w = el.clientWidth,
        h = el.clientHeight,
        dpr = Math.min(devicePixelRatio, 2)
      if (
        el.width !== Math.round(w * dpr) ||
        el.height !== Math.round(h * dpr)
      ) {
        el.width = Math.round(w * dpr)
        el.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const [pan, tilt, zoom, level] = camera.current
      ctx.strokeStyle = ctx.fillStyle = "#e1eeff"
      for (
        let i = 0;
        i < Math.min(dust.length, (w * h) / (650 - zoom * 450));
        i++
      ) {
        const [u, v, depth, a] = dust[i]
        // Wrap stars behind the far plane as they pass the viewer.
        const z = (depth + level * 0.118) % 1
        const s = 1 / (1 - z * zoom)
        const x = w * (0.5 + (u - pan * z) * s),
          y = h * (0.5 + (v - tilt * z) * s)
        if (x < 0 || x > w || y < 0 || y > h) continue
        ctx.globalAlpha = (0.23 + a * 0.76) * Math.min(1, z * 10, (1 - z) * 8)
        if (Math.abs(speed) > 0.001 && s > 1.3) {
          const trail = speed * z * s
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x - (x - w * 0.5) * trail, y - (y - h * 0.5) * trail)
          ctx.lineWidth = s * (0.25 + a * 0.5)
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(x, y, (0.27 + z * 0.3 + a * 0.46) * s, 0, Math.PI * 2)
        ctx.fill()
        if (a > 0.55) {
          ctx.globalAlpha *= a * 0.12
          ctx.beginPath()
          ctx.arc(x, y, 3.8 * s, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    const [x, y] =
      selected === undefined ? [160, 135] : maps[path].points[selected]
    const dest = !reduced
      ? [
          { Strength: -0.13, Yoga: 0, Books: 0.13 }[path] +
            (x - 160) / 2100 +
            (branch - 1) * 0.025,
          (y - 135) / 1200,
          selected === undefined ? 0 : 0.34,
          selected ?? 0,
        ]
      : [0, 0, 0, 0]
    const origin = camera.current
    render()
    const controller = animate(0, 1, {
      duration: reduced ? 0 : 1.04,
      ease: [0.28, 0.07, 0.19, 1],
      onUpdate(t) {
        speed =
          Math.sign(dest[3] - origin[3] || dest[2] - origin[2]) *
          0.018 *
          Math.sin(Math.PI * t)
        camera.current = dest.map((v, i) => origin[i] + (v - origin[i]) * t)
        render()
      },
    })
    window.addEventListener("resize", render)
    return () => {
      controller.stop()
      window.removeEventListener("resize", render)
    }
  }, [path, selected, branch, reduced])
  return (
    <div
      className={"sky " + path + (selected !== undefined ? " zoomed" : "")}
      style={{ "--level": selected ?? 0 } as React.CSSProperties}
      aria-hidden
    >
      <div className="mist frost" />
      <div className="mist ember" />
      <canvas ref={canvas} />
    </div>
  )
}
