"use client"

import { createAuthClient } from "@neon/auth/next"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { CloudCheck, CloudUpload, CloudAlert, X } from "lucide-react"
import { initial, readProgress, storageKey, type Progress } from "./planner"

const auth = createAuthClient()
type Account = { id: string; email: string }
type Status =
  | "loading"
  | "guest"
  | "choose"
  | "saved"
  | "saving"
  | "offline"
  | "conflict"
  | "failed"
  | "localError"
const sessionKey = "highroad.session-change"

export function useProgress() {
  const [data, setData] = useState(initial)
  const [account, setAccount] = useState<Account | null>(null)
  const [status, setStatus] = useState<Status>("loading")
  const revision = useRef(0)
  const pending = useRef<Progress | null>(null)
  const writing = useRef(false)
  const [guest, setGuest] = useState(initial)
  useEffect(() => {
    let active = true
    async function load() {
      let local = true
      let localData = initial
      try {
        localData = readProgress(localStorage)
      } catch {
        local = false
      }
      try {
        const r = await fetch("/api/progress", { cache: "no-store" })
        if (!active) return
        if (r.status === 401) {
          setData(localData)
          setStatus(local ? "guest" : "localError")
          return
        }
        if (!r.ok) throw Error()
        const state = await r.json()
        if (!active) return
        setGuest(localData)
        setAccount(state.account)
        revision.current = state.revision
        setData(state.progress ?? initial)
        setStatus(!state.progress && localData !== initial ? "choose" : "saved")
      } catch {
        if (active) setStatus("failed")
      }
    }
    void load()
    function sync(e: StorageEvent) {
      if (e.key === sessionKey) window.location.reload()
    }
    function warn(e: BeforeUnloadEvent) {
      if (writing.current || pending.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener("beforeunload", warn)
    window.addEventListener("storage", sync)
    return () => {
      active = false
      window.removeEventListener("storage", sync)
      window.removeEventListener("beforeunload", warn)
    }
  }, [])
  useEffect(() => {
    if (status !== "guest") return
    function refresh(e: StorageEvent) {
      if (e.key === storageKey) {
        try {
          setData(readProgress(localStorage))
        } catch {
          setStatus("localError")
        }
      }
    }
    window.addEventListener("storage", refresh)
    return () => window.removeEventListener("storage", refresh)
  }, [status])
  async function flush() {
    if (writing.current || !account) return
    writing.current = true
    setStatus("saving")
    try {
      while (pending.current) {
        const snapshot: Progress = pending.current
        const result = await fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account: account.id,
            revision: revision.current,
            progress: snapshot,
          }),
        })
        if ([401, 403, 409].includes(result.status)) {
          setStatus("conflict")
          return
        }
        if (!result.ok) throw Error()
        revision.current = (await result.json()).revision
        if (pending.current === snapshot) pending.current = null
      }
      setStatus("saved")
    } catch {
      setStatus("offline")
    } finally {
      writing.current = false
    }
  }
  function save(next: Progress) {
    if (status === "loading" || status === "failed" || status === "conflict")
      return
    setData(next)
    if (!account) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
        setStatus("guest")
      } catch {
        setStatus("localError")
      }
      return
    }
    pending.current = next
    void flush()
  }
  function reload() {
    pending.current = null
    window.location.reload()
  }
  return {
    data,
    save,
    account,
    status,
    guest,
    flush,
    reload,
  }
}

type State = ReturnType<typeof useProgress>
export function AccountMenu({ state }: { state: State }) {
  const { status, account, guest, save, flush, reload } = state

  const dialog = useRef<HTMLDialogElement>(null)
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const needsChoice = status === "choose"
  const issue =
    status === "offline" || status === "conflict" || status === "failed"
  useEffect(() => {
    if (needsChoice) dialog.current?.showModal()
  }, [needsChoice])
  function refresh() {
    try {
      localStorage.setItem(sessionKey, Date.now().toString())
    } catch {}
    window.location.reload()
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email")).trim()
    const password = String(form.get("password"))
    setBusy(true)
    setMessage("")
    try {
      const result = account
        ? await auth.signOut()
        : signup
          ? await auth.signUp.email({
              email,
              password,
              name: email.split("@")[0],
            })
          : await auth.signIn.email({ email, password })
      if (result.error) {
        setMessage(result.error.message || "Unable to continue. Try again.")
        return
      }
      if (!account) {
        const check = await fetch("/api/auth/get-session", {
          cache: "no-store",
        })
        if (!check.ok || !(await check.json())?.user) {
          setMessage(
            "Session unavailable. Check that cookies are allowed, then sign in."
          )
          return
        }
      }
      refresh()
    } catch {
      setMessage("Could not reach sign-in. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  function choose(progress: Progress) {
    save(progress)
    dialog.current?.close()
  }
  return (
    <>
      <button
        className="account-open"
        disabled={status === "loading"}
        onClick={() => {
          setMessage("")
          dialog.current?.showModal()
        }}
        aria-label={
          account
            ? "Account and sync"
            : issue
              ? "Account unavailable"
              : "Sign in"
        }
      >
        {issue ? (
          <CloudAlert size={18} />
        ) : account ? (
          status === "saving" ? (
            <CloudUpload size={19} />
          ) : (
            <CloudCheck size={19} />
          )
        ) : status === "loading" ? (
          "…"
        ) : (
          "Sign in"
        )}
      </button>
      {issue && (
        <div className="sync-error" role="alert">
          {status === "conflict"
            ? "Session or saved progress changed. Your edits are unsaved."
            : status === "failed"
              ? "Could not load your account."
              : "Progress is unsaved."}{" "}
          <button onClick={status === "offline" ? flush : reload}>
            {status === "offline" ? "Retry" : "Reload"}
          </button>
        </div>
      )}
      {status === "localError" && (
        <div className="sync-error" role="alert">
          Browser storage unavailable. Changes may not persist.
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="access-heading"
        onCancel={(e) => {
          if (needsChoice || busy) e.preventDefault()
        }}
        onClose={() => {
          setMessage("")
          setSignup(false)
          dialog.current?.querySelector("form")?.reset()
        }}
      >
        <form method="post" className="sheet access" onSubmit={submit}>
          {!needsChoice && (
            <button
              type="button"
              className="dismiss"
              disabled={busy}
              aria-label="Close account"
              onClick={() => dialog.current?.close()}
            >
              <X size={21} />
            </button>
          )}
          <h2 id="access-heading">
            {needsChoice
              ? "Bring your progress?"
              : account
                ? "Account"
                : signup
                  ? "Create account"
                  : "Sign in"}
          </h2>
          {needsChoice ? (
            <>
              <p>
                {account?.email} has no saved progress. This browser has
                Strength {guest.level.Strength + 1}, Yoga {guest.level.Yoga + 1}{" "}
                and {guest.read.length} finished books. The local copy stays on
                this device.
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="primary"
                  onClick={() => choose(guest)}
                >
                  Copy to account
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() => choose(initial)}
                >
                  Start fresh
                </button>
              </div>
            </>
          ) : account ? (
            <>
              <p>{account.email}</p>
              <p role="status">
                {status === "saving"
                  ? "Saving…"
                  : issue
                    ? "Changes have not been saved."
                    : "Progress saved to this account."}
              </p>
              <button
                disabled={busy || status === "saving" || issue}
                type="submit"
                className="primary"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <p>Save your progress across devices.</p>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete={signup ? "new-password" : "current-password"}
                  minLength={8}
                  maxLength={128}
                  placeholder={signup ? "At least 8 characters" : ""}
                  required
                />
              </label>
              <div className="actions">
                <button className="primary" type="submit" disabled={busy}>
                  {busy ? "Connecting…" : signup ? "Create account" : "Sign in"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="link"
                  onClick={() => {
                    setSignup(!signup)
                    setMessage("")
                  }}
                >
                  {signup ? "Sign in instead" : "Create account"}
                </button>
              </div>
            </>
          )}
          {message && <p role="alert">{message}</p>}
        </form>
      </dialog>
    </>
  )
}
