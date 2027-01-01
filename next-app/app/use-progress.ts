import { useEffect, useEffectEvent, useRef, useState } from "react"
import { initial, readProgress, storageKey, type Progress } from "./planner"
import {
  copyKey,
  copyOf,
  readCopy,
  reconcile,
  signedInKey,
  type Account,
  type Copy,
  type Saved,
} from "./sync"

export type Status =
  | "loading"
  | "guest"
  // A new account, and this browser has guest progress to bring along.
  | "choose"
  | "saved"
  | "saving"
  // The account can't be reached. Changes wait on this device.
  | "offline"
  // The session ended. Changes wait on this device.
  | "expired"
  // This device and the account both changed.
  | "conflict"
  // Signed in, unreachable, and nothing is kept on this device yet.
  | "failed"
  | "localError"

function remember(id: string | null) {
  try {
    if (id) localStorage.setItem(signedInKey, id)
    else localStorage.removeItem(signedInKey)
  } catch {}
}

export function useProgress() {
  const [data, setData] = useState(initial)
  const [account, setAccount] = useState<Account | null>(null)
  const [status, setStatus] = useState<Status>("loading")
  const [guest, setGuest] = useState(initial)
  // False when the browser refused to keep a copy, so a closed tab loses it.
  const [kept, setKept] = useState(true)
  // The account's version, while the two differ.
  const [rival, setRival] = useState<Copy | null>(null)
  const copy = useRef<Copy | null>(null)
  const busy = useRef(false)
  const asked = useRef(0)

  function keep(next: Copy) {
    copy.current = next
    try {
      localStorage.setItem(copyKey(next.account.id), JSON.stringify(next))
      setKept(true)
    } catch {
      setKept(false)
    }
  }
  function show(next: Copy) {
    setAccount(next.account)
    setData(next.progress)
  }
  function toGuest() {
    copy.current = null
    setAccount(null)
    try {
      setData(readProgress(localStorage))
      setStatus("guest")
    } catch {
      setData(initial)
      setStatus("localError")
    }
  }

  // Asks the account for its version and settles any difference.
  async function pull(): Promise<void> {
    asked.current = Date.now()
    const r = await fetch("/api/progress", {
      cache: "no-store",
      // A dead connection shouldn't hold the app on its loading state.
      signal: AbortSignal.timeout(12000),
    })
    if (r.status === 401) {
      if (copy.current?.unsent) return setStatus("expired")
      if (copy.current) forget()
      else remember(null)
      // Guests are already training.
      if (status !== "guest") toGuest()
      return
    }
    if (!r.ok) throw Error()
    const saved: Saved = await r.json()
    if (copy.current?.account.id !== saved.account.id) {
      copy.current = null
      try {
        copy.current = readCopy(localStorage, saved.account.id)
      } catch {}
    }
    remember(saved.account.id)
    const next = reconcile(copy.current, saved)
    if (next === "send") {
      const mine = { ...copy.current!, account: saved.account }
      keep(mine)
      show(mine)
      return send()
    }
    if (next === "ask") {
      show(copy.current!)
      setRival(copyOf(saved))
      return setStatus("conflict")
    }
    const theirs = copyOf(saved)
    // Nothing new: leave what is on screen alone.
    const same =
      copy.current?.revision === theirs.revision && status !== "loading"
    keep(theirs)
    if (!same) show(theirs)
    let local = initial
    try {
      // Read now: a guest may have trained while the answer was on its way.
      local = readProgress(localStorage)
    } catch {}
    setGuest(local)
    setStatus(!saved.progress && local !== initial ? "choose" : "saved")
  }
  // Sends whatever waits on this device. Runs inside sync, one at a time.
  async function send(): Promise<void> {
    while (copy.current?.unsent) {
      const sent = copy.current
      setStatus("saving")
      const r = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: sent.account.id,
          revision: sent.revision,
          progress: sent.progress,
        }),
        signal: AbortSignal.timeout(15000),
      })
      if (r.status === 401) return setStatus("expired")
      // Changed on another device, or another account signed in here.
      if (r.status === 409 || r.status === 403) return pull()
      if (!r.ok) throw Error()
      const { revision } = await r.json()
      // More may have been done while this was on its way.
      const now = copy.current!
      keep({ ...now, revision, unsent: now.progress !== sent.progress })
    }
    setStatus("saved")
  }
  async function sync(work: () => Promise<void>) {
    if (busy.current) return
    busy.current = true
    try {
      await work()
    } catch {
      stuck("failed")
    } finally {
      busy.current = false
    }
  }
  // No answer. That only matters while something waits to be sent.
  function stuck(empty: Status) {
    setStatus(!copy.current ? empty : copy.current.unsent ? "offline" : "saved")
  }
  const flush = () => sync(send)

  const load = useEffectEvent(async () => {
    let signedIn: string | null = null
    try {
      signedIn = localStorage.getItem(signedInKey)
      copy.current = readCopy(localStorage, signedIn)
      if (!signedIn) {
        // Guests start on their own data at once. The answer below only
        // matters if this browser turns out to be signed in.
        setData(readProgress(localStorage))
        setStatus("guest")
      }
    } catch {
      setStatus("localError")
    }
    if (copy.current) {
      // The device's copy opens at once, with or without a connection.
      show(copy.current)
      setStatus(copy.current.unsent ? "saving" : "saved")
    }
    if (busy.current) return
    busy.current = true
    try {
      await pull()
    } catch {
      // Guests carry on. A signed-in browser never shows guest data as theirs.
      if (copy.current || signedIn) stuck("failed")
    } finally {
      busy.current = false
    }
  })
  // Runs when the connection returns or the app comes back to the front.
  const wake = useEffectEvent((patient: boolean) => {
    if (!account || status === "conflict" || status === "choose") return
    if (status === "offline" || status === "expired") void sync(pull)
    else if (
      patient &&
      status === "saved" &&
      Date.now() - asked.current > 60000
    )
      // Pick up what another device did, before changing it here. Being
      // offline is no problem while nothing waits.
      void sync(() => pull().catch(() => {}))
  })
  const shared = useEffectEvent((e: StorageEvent) => {
    try {
      if (!account && e.key === storageKey && status === "guest")
        setData(readProgress(localStorage))
      // Signed in, out or over in another tab.
      if (e.key === signedInKey && (e.newValue ?? "") !== (account?.id ?? ""))
        window.location.reload()
      if (account && e.key === copyKey(account.id) && !busy.current) {
        const other = readCopy(localStorage, account.id)
        if (!other || copy.current?.unsent) return
        copy.current = other
        setData(other.progress)
      }
    } catch {
      setStatus("localError")
    }
  })
  const unsafe = useEffectEvent(
    () => !!copy.current?.unsent && (!kept || status === "saving")
  )
  useEffect(() => {
    queueMicrotask(() => void load())
    const back = () => wake(false)
    const seen = () => {
      if (document.visibilityState === "visible") wake(true)
    }
    const other = (e: StorageEvent) => shared(e)
    const warn = (e: BeforeUnloadEvent) => {
      if (!unsafe()) return
      e.preventDefault()
      e.returnValue = true
    }
    const retry = setInterval(back, 30000)
    window.addEventListener("online", back)
    document.addEventListener("visibilitychange", seen)
    window.addEventListener("storage", other)
    window.addEventListener("beforeunload", warn)
    return () => {
      clearInterval(retry)
      window.removeEventListener("online", back)
      document.removeEventListener("visibilitychange", seen)
      window.removeEventListener("storage", other)
      window.removeEventListener("beforeunload", warn)
    }
  }, [])

  function save(next: Progress) {
    if (status === "loading" || status === "failed" || status === "conflict")
      return
    setData(next)
    if (!account || !copy.current) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
        setStatus("guest")
      } catch {
        setStatus("localError")
      }
      return
    }
    keep({ ...copy.current, progress: next, unsent: true })
    if (status !== "expired") void flush()
  }
  // Keeps one of the two versions. The other one is given up.
  function settle(mine: boolean) {
    if (!rival || !copy.current) return
    const next = mine
      ? { ...copy.current, revision: rival.revision, unsent: true }
      : rival
    keep(next)
    show(next)
    setRival(null)
    if (mine) void flush()
    else setStatus("saved")
  }
  // Removes the account's progress from this device.
  function forget() {
    try {
      if (copy.current)
        localStorage.removeItem(copyKey(copy.current.account.id))
    } catch {}
    copy.current = null
    remember(null)
  }
  return {
    data,
    save,
    account,
    setName(name: string) {
      if (!copy.current) return
      const named = { ...copy.current.account, name }
      keep({ ...copy.current, account: named })
      setAccount(named)
    },
    status,
    kept,
    guest,
    rival,
    settle,
    forget,
    leave() {
      forget()
      toGuest()
    },
    retry: () => sync(pull),
    reload: () => window.location.reload(),
  }
}
