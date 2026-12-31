"use client"

import "@/lib/random-uuid"
import { createAuthClient } from "@neon/auth/next"
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type Ref,
} from "react"
import { Eye, EyeOff, CloudAlert, X } from "lucide-react"
import {
  initial,
  normalizeProgress,
  readProgress,
  storageKey,
  type Progress,
} from "./planner"
import { Alarm, Working } from "./effects"
import { Profile, type Account } from "./profile"

const auth = createAuthClient()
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
// Set while this browser is signed in, so an outage never shows guest data as
// the account's. Without it, guests keep training when the server is down.
const signedInKey = "highroad.signed-in"

type Mode = "signin" | "signup" | "forgot" | "reset"
const titles: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Reset password",
  reset: "Enter your code",
}
const intros: Record<Mode, string> = {
  signin: "Pick up your progress on this device.",
  signup:
    "Optional. An account saves your progress and syncs it across devices.",
  forgot: "We’ll email you a code to set a new password.",
  reset:
    "We only send a code if this email already has an account. Nothing after a few minutes? Check spam, or go back and create an account.",
}
const actions: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Email me a code",
  reset: "Save password and sign in",
}
const doing: Record<Mode, string> = {
  signin: "Signing in",
  signup: "Creating account",
  forgot: "Sending code",
  reset: "Saving password",
}
const problems: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Wrong email or password.",
  USER_ALREADY_EXISTS: "You already have an account. Sign in.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "You already have an account. Sign in.",
  INVALID_PASSWORD: "That isn’t your current password.",
  INVALID_OTP: "Wrong code.",
  OTP_EXPIRED: "This code has expired.",
  TOO_MANY_ATTEMPTS: "Too many tries. Get a new code.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  INVALID_ORIGIN: "Sign-in isn’t available at this address.",
}

function remember(signedIn: boolean) {
  try {
    if (signedIn) localStorage.setItem(signedInKey, "1")
    else localStorage.removeItem(signedInKey)
  } catch {}
}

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
      let signedIn = false
      try {
        signedIn = !!localStorage.getItem(signedInKey)
        localData = readProgress(localStorage)
      } catch {
        local = false
      }
      // Guests start on their own data at once. The answer below only matters
      // if this browser turns out to be signed in.
      const early = local && !signedIn
      if (early) {
        setData(localData)
        setStatus("guest")
      }
      try {
        // A dead connection shouldn't hold the app on its loading state.
        const r = await fetch("/api/progress", {
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
        })
        if (!active) return
        if (r.status === 401) {
          remember(false)
          if (early) return
          setData(localData)
          setStatus(local ? "guest" : "localError")
          return
        }
        if (!r.ok) throw Error()
        const state = await r.json()
        if (!active) return
        // A guest may have trained while the answer was on its way.
        if (early) localData = readProgress(localStorage)
        setGuest(localData)
        remember(true)
        setAccount(state.account)
        revision.current = state.revision
        setData(normalizeProgress(state.progress ?? initial))
        setStatus(!state.progress && localData !== initial ? "choose" : "saved")
      } catch {
        if (!active || early) return
        if (signedIn) return setStatus("failed")
        setData(localData)
        setStatus(local ? "guest" : "localError")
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
    setName: (name: string) =>
      setAccount((current) => current && { ...current, name }),
    status,
    guest,
    flush,
    reload,
  }
}

type State = ReturnType<typeof useProgress>
export type AccountHandle = { signup: () => void }
export function AccountMenu({
  state,
  ref,
}: {
  state: State
  ref?: Ref<AccountHandle>
}) {
  const { data, status, account, setName, guest, save, flush, reload } = state

  const dialog = useRef<HTMLDialogElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [mode, setMode] = useState<Mode>("signin")
  // A new visit starts the profile on its first page.
  const [visit, setVisit] = useState(0)
  useImperativeHandle(ref, () => ({
    signup() {
      setMode("signup")
      dialog.current?.showModal()
    },
  }))
  const signup = mode === "signup"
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
    // Stay busy until the page is gone.
    return new Promise<never>(() => {})
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email")).trim()
    const password = String(form.get("password"))
    await attempt(async () => {
      if (mode === "forgot") {
        const sent = await auth.emailOtp.sendVerificationOtp({
          email,
          type: "forget-password",
        })
        if (!failed(sent.error)) setMode("reset")
        return
      }
      if (mode === "reset") {
        const reset = await auth.emailOtp.resetPassword({
          email,
          otp: String(form.get("code")).trim(),
          password,
        })
        if (failed(reset.error)) return
        // The code is spent. If the sign-in below fails, retry from there.
        setMode("signin")
      }
      const result = signup
        ? await auth.signUp.email({
            email,
            password,
            name: email.split("@")[0],
          })
        : await auth.signIn.email({ email, password })
      if (failed(result.error)) return
      const check = await fetch("/api/auth/get-session", { cache: "no-store" })
      if (!check.ok || !(await check.json())?.user) {
        setMessage("Allow cookies to sign in.")
        setMode("signin")
        return
      }
      await refresh()
    })
  }
  function failed(error: { code?: string; message?: string } | null) {
    if (!error) return false
    if (error.code?.startsWith("USER_ALREADY_EXISTS")) setMode("signin")
    setMessage(
      problems[error.code ?? ""] ||
        error.message ||
        "That didn’t work. Try again."
    )
    return true
  }
  async function attempt(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage("")
    try {
      await work()
    } catch (cause) {
      // The Neon client throws rejected requests. The server's own code and
      // message sit on `error`. Anything else is a network failure.
      const answer = (cause as { error?: { code?: string; message?: string } })
        .error
      if (answer?.code || answer?.message) failed(answer)
      else setMessage("No connection.")
    } finally {
      setBusy(false)
    }
  }
  async function rename(name: string) {
    let done = false
    await attempt(async () => {
      if (failed((await auth.updateUser({ name })).error)) return
      setName(name)
      done = true
    })
    return done
  }
  async function changePassword(currentPassword: string, newPassword: string) {
    let done = false
    await attempt(async () => {
      const result = await auth.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })
      done = !failed(result.error)
    })
    return done
  }
  function signOut() {
    void attempt(async () => {
      if (!failed((await auth.signOut()).error)) await refresh()
    })
  }
  function change(next: Mode) {
    setRevealed(false)
    setMode(next)
    setMessage("")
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
            ? "Profile"
            : issue
              ? "Account unavailable"
              : status === "loading"
                ? "Account"
                : "Sign in"
        }
      >
        {issue ? (
          <CloudAlert size={18} />
        ) : account ? (
          "Profile"
        ) : status === "loading" ? null : (
          "Sign in"
        )}
      </button>
      {issue && (
        <div className="sync-error" role="alert">
          {status === "conflict"
            ? "Changed on another device. Last change not saved."
            : status === "failed"
              ? "Progress didn’t load."
              : "Not saved."}{" "}
          {status !== "failed" && (
            <button onClick={status === "offline" ? flush : reload}>
              {status === "offline" ? "Retry" : "Reload"}
            </button>
          )}
        </div>
      )}
      {status === "localError" && (
        <div className="sync-error" role="alert">
          Progress can’t be saved in this browser.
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
          setRevealed(false)
          setMode("signin")
          setVisit((n) => n + 1)
          dialog.current?.querySelector("form")?.reset()
        }}
      >
        <div className="sheet access">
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
          {(needsChoice || !account) && (
            <h2 id="access-heading">
              {needsChoice ? "Bring your progress?" : titles[mode]}
            </h2>
          )}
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
            <Profile
              key={visit}
              {...{ account, data, busy, rename, changePassword, signOut }}
              canSignOut={status !== "saving" && !issue}
              sync={
                status === "saving"
                  ? "Saving…"
                  : issue
                    ? "Changes have not been saved."
                    : "Progress saved to this account."
              }
            />
          ) : (
            <form method="post" onSubmit={submit}>
              <p>{intros[mode]}</p>
              <label>
                Email
                <input
                  type="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  inputMode="email"
                  enterKeyHint={mode === "forgot" ? "send" : "next"}
                  name="email"
                  autoComplete="username"
                  required
                />
              </label>
              {mode === "reset" && (
                <label>
                  Code from the email
                  <input
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    enterKeyHint="next"
                    maxLength={12}
                    required
                  />
                </label>
              )}
              {mode !== "forgot" && (
                <>
                  <label htmlFor="access-password">
                    {mode === "reset" ? "New password" : "Password"}
                  </label>
                  <div className="password-field">
                    <input
                      id="access-password"
                      enterKeyHint="go"
                      type={revealed ? "text" : "password"}
                      name="password"
                      autoComplete={
                        mode === "signin" ? "current-password" : "new-password"
                      }
                      minLength={8}
                      maxLength={128}
                      aria-describedby={
                        mode === "signin" ? undefined : "password-rule"
                      }
                      required
                    />
                    <button
                      disabled={busy}
                      type="button"
                      aria-label={revealed ? "Hide password" : "Show password"}
                      onClick={() => setRevealed(!revealed)}
                    >
                      {revealed ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                  {mode !== "signin" && (
                    <small id="password-rule">At least 8 characters</small>
                  )}
                </>
              )}
              {message && <Alarm>{message}</Alarm>}
              <div className="actions">
                <button className="primary" type="submit" disabled={busy}>
                  {busy ? <Working>{doing[mode]}</Working> : actions[mode]}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="link"
                  onClick={() =>
                    change(mode === "signin" ? "signup" : "signin")
                  }
                >
                  {mode === "signin"
                    ? "New here? Create account"
                    : signup
                      ? "Have an account? Sign in"
                      : "Back to sign in"}
                </button>
                {(mode === "signin" || mode === "reset") && (
                  <button
                    type="button"
                    disabled={busy}
                    className="link quiet"
                    onClick={() => change("forgot")}
                  >
                    {mode === "signin" ? "Forgot password?" : "Send a new code"}
                  </button>
                )}
              </div>
            </form>
          )}
          {message && (account || needsChoice) && <Alarm>{message}</Alarm>}
        </div>
      </dialog>
    </>
  )
}
