import { useRef, type TouchEvent } from "react"

// Leave vertical scrolling, zoom and the browser's edge gestures alone.
// A quick flick counts sooner than a slow drag.
export function swipeStep(dx: number, dy: number, ms = Infinity) {
  return Math.abs(dx) >= (ms < 250 ? 28 : 48) &&
    Math.abs(dx) > Math.abs(dy) * 1.6
    ? dx < 0
      ? 1
      : -1
    : 0
}

type Options = {
  // Set to false to let an outer swipe area handle the gesture.
  enabled?: boolean
  // Horizontal travel in pixels while the finger is down, then 0.
  onDrag?: (dx: number) => void
}

// The innermost enabled swipe area wins. A dialog never moves the page below it.
export function useSwipe(
  move: (step: number) => void,
  { enabled = true, onDrag }: Options = {}
) {
  const origin = useRef<{
    x: number
    y: number
    at: number
    axis?: "x" | "y"
  } | null>(null)
  if (!enabled) return {}
  function cancel() {
    if (origin.current?.axis === "x") onDrag?.(0)
    origin.current = null
  }
  return {
    onTouchStart(e: TouchEvent) {
      cancel()
      e.stopPropagation()
      const target = e.target as Element
      const dialog = target.closest("dialog")
      const finger = e.touches[0]
      if (
        e.touches.length > 1 ||
        finger.clientX <= 20 ||
        finger.clientX >= window.innerWidth - 20 ||
        (dialog &&
          dialog !== e.currentTarget &&
          !dialog.contains(e.currentTarget))
      )
        return
      origin.current = { x: finger.clientX, y: finger.clientY, at: e.timeStamp }
    },
    onTouchMove(e: TouchEvent) {
      const start = origin.current
      if (!start || !onDrag) return
      const dx = e.touches[0].clientX - start.x
      const dy = e.touches[0].clientY - start.y
      if (!start.axis && Math.hypot(dx, dy) > 8)
        start.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      if (start.axis === "x") onDrag(dx)
    },
    onTouchCancel: cancel,
    onTouchEnd(e: TouchEvent) {
      const start = origin.current
      cancel()
      if (!start || e.touches.length) return
      const end = e.changedTouches[0]
      const step = swipeStep(
        end.clientX - start.x,
        end.clientY - start.y,
        e.timeStamp - start.at
      )
      if (step) move(step)
    },
  }
}
