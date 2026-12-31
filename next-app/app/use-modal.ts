import { useLayoutEffect, useRef } from "react"

// Opens a dialog while its component is on screen. It is closed before it leaves
// the page, so the browser can hand focus back to the button that opened it.
export function useModal() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return ref
}
