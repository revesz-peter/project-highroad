import { useState } from "react"
import { useReducedMotion } from "motion/react"
import { Pause, Play, RotateCcw } from "lucide-react"

// Top-down plan. The bell icon follows an ellipse through the front and back
// handoffs. A fixed path and labels still describe it with motion disabled.
export function BellPath({ halo }: { halo: boolean }) {
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(!reduced)
  const [reverse, setReverse] = useState(false)
  const orbit = halo
    ? "M160 112 A56 44 0 1 1 160 24 A56 44 0 1 1 160 112"
    : "M160 112 A91 44 0 1 1 160 24 A91 44 0 1 1 160 112"
  return (
    <figure className="bell-path">
      <svg
        viewBox="0 0 320 142"
        role="img"
        aria-label={
          halo
            ? "Top view. Circle the head with both hands, returning to the chest."
            : "Top view. Pass the bell behind your back and again in front of your waist."
        }
      >
        <ellipse
          cx="160"
          cy="68"
          rx={halo ? 20 : 49}
          ry={halo ? 22 : 21}
          fill="#b9c9dd15"
          stroke="#a3b6c990"
        />
        {halo && <path d="M155 89 L160 95 L165 89" fill="#a3b6c9" />}
        <text x="160" y="72">
          {halo ? "Head" : "Waist"}
        </text>
        <path d={orbit} fill="none" stroke="#cbb18a" strokeDasharray="3 4" />
        <g transform={reverse ? "translate(320 0) scale(-1 1)" : undefined}>
          <path
            d={
              halo
                ? "M99 73l5-8 5 8M211 63l5 8 5-8"
                : "M64 73l5-8 5 8M246 63l5 8 5-8"
            }
            stroke="#f2d6a8"
            strokeWidth="1.7"
            fill="none"
          />
        </g>
        <text x="160" y="11">
          {halo ? "Behind head" : "Back · switch hands"}
        </text>
        <text x="160" y="138">
          {halo ? "Chest" : "Front · switch hands"}
        </text>
        <g
          className="travel"
          style={{
            offsetPath: 'path("' + orbit + '")',
            offsetRotate: "0deg",
            offsetAnchor: "center",
            animationPlayState: playing ? "running" : "paused",
            animationDirection: reverse ? "reverse" : "normal",
          }}
        >
          <path
            d="M-5 -3Q-7 -12 0 -12T5 -3"
            stroke="#ffe3a9"
            strokeWidth="2"
            fill="none"
          />
          <path d="M-5 7C-12 -1 -6 -6 0 -6S12 -1 5 7Z" fill="#ffe3a9" />
        </g>
      </svg>
      <figcaption>
        <span>Top view</span>
        <button
          onClick={() => setReverse(!reverse)}
          aria-label="Reverse direction"
        >
          <RotateCcw size={15} />
        </button>
        <button
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause motion" : "Play motion"}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
      </figcaption>
    </figure>
  )
}
