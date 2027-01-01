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
import { initial, type Progress } from "./planner"
import { Alarm, Working } from "./effects"
import { Profile } from "./profile"
import { summary } from "./sync"
import type { useProgress } from "./use-progress"

const auth = createAuthClient()
type Mode = "signin" | "signup" | "forgot" | "reset" | "verify"
const titles: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Reset password",
  reset: "Enter your code",
  verify: "Confirm your email",
}
const intros: Record<Mode, string> = {
  signin: "Pick up your progress on this device.",
  signup:
    "Optional. An account saves your progress and syncs it across devices.",
  forgot: "We’ll email you a code to set a new password.",
  reset:
    "We only send a code if this email already has an account. Nothing after a few minutes? Check spam, or go back and create an account.",
  verify: "We’ve emailed you a code. Nothing after a few minutes? Check spam.",
}
const actions: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Email me a code",
  reset: "Save password and sign in",
  verify: "Confirm and sign in",
}
const doing: Record<Mode, string> = {
  signin: "Signing in",
  signup: "Creating account",
  forgot: "Sending code",
  reset: "Saving password",
  verify: "Confirming",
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

type State = ReturnType<typeof useProgress>
export type AccountHandle = { signup: () => void }
export function AccountMenu({
  state,
  ref,
}: {
  state: State
  ref?: Ref<AccountHandle>
}) {
  const { data, status, account, guest, save, rival, settle } = state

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
  const [sure, setSure] = useState(false)
  const needsChoice = status === "choose" || status === "conflict"
  const expired = status === "expired"
  // Changes wait on this device, or nothing could be loaded.
  const issue = status === "offline" || status === "failed" || expired
  useEffect(() => {
    if (needsChoice) dialog.current?.showModal()
  }, [needsChoice])
  function refresh() {
    window.location.reload()
    // Stay busy until the page is gone.
    return new Promise<never>(() => {})
  }
  async function sendCode(email: string) {
    return !failed(
      (
        await auth.emailOtp.sendVerificationOtp({
          email,
          type: "email-verification",
        })
      ).error
    )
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
      if (mode === "verify") {
        const code = String(form.get("code")).trim()
        const confirmed = await auth.emailOtp.verifyEmail({ email, otp: code })
        if (failed(confirmed.error)) return
        if (await hasSession()) await refresh()
        setMode("signin")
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
      if (!(await hasSession())) {
        // Accounts that must confirm their email get no session yet.
        if (signup && !result.data?.token) {
          if (await sendCode(email)) setMode("verify")
          return
        }
        setMessage("Allow cookies to sign in.")
        setMode("signin")
        return
      }
      await refresh()
    }, email)
  }
  async function hasSession() {
    const check = await fetch("/api/auth/get-session", { cache: "no-store" })
    return check.ok && !!(await check.json())?.user
  }
  function failed(error: { code?: string; message?: string } | null) {
    if (!error) return false
    if (error.code?.startsWith("USER_ALREADY_EXISTS")) setMode("signin")
    setMessage(
      problems[error.code ?? ""] || error.message || "That didn’t work."
    )
    return true
  }
  async function attempt(work: () => Promise<void>, unverified?: string) {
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
      if (answer?.code === "EMAIL_NOT_VERIFIED" && unverified) {
        try {
          if (await sendCode(unverified)) setMode("verify")
        } catch {
          setMessage("No connection.")
        }
        return
      }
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
      state.setName(name)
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
      if (failed((await auth.signOut()).error)) return
      state.forget()
      await refresh()
    })
  }
  async function remove(password: string) {
    await attempt(async () => {
      const answer = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (!answer.ok) return void failed(await answer.json())
      state.forget()
      // The account is gone. This only clears the cookies.
      await auth.signOut().catch(() => {})
      await refresh()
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
      {status === "failed" && (
        <div className="sync-error" role="alert">
          Progress didn’t load.
        </div>
      )}
      {(status === "offline" || expired) && (
        <div
          className={"sync-error" + (state.kept ? " calm" : "")}
          role={state.kept ? "status" : "alert"}
        >
          {!state.kept
            ? "Not saved."
            : expired
              ? "Signed out. Changes stay on this device."
              : "Not synced. Saved on this device."}{" "}
          <button
            onClick={() =>
              expired ? dialog.current?.showModal() : void state.retry()
            }
          >
            {expired ? "Sign in" : "Retry"}
          </button>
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
          setSure(false)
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
          {(needsChoice || !account || expired) && (
            <h2 id="access-heading">
              {rival
                ? "Which progress do you want to keep?"
                : needsChoice
                  ? "Bring your progress?"
                  : titles[mode]}
            </h2>
          )}
          {rival ? (
            <>
              <p>
                This device and your account both changed. The one you don’t
                choose is replaced.
              </p>
              <div className="versions">
                {[data, rival.progress].map((version, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => {
                      settle(!i)
                      dialog.current?.close()
                    }}
                  >
                    <b>{i ? "Your account" : "This device"}</b>
                    <span>{summary(version, i ? data : rival.progress)}</span>
                  </button>
                ))}
              </div>
            </>
          ) : needsChoice ? (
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
          ) : account && !expired ? (
            <Profile
              key={visit}
              {...{ account, data, busy, rename, changePassword, signOut }}
              {...{ remove, save }}
              canSignOut={status !== "saving" && !issue}
              sync={
                status === "saving"
                  ? "Saving…"
                  : issue
                    ? "Saved on this device. Syncs when you’re online."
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
              {(mode === "reset" || mode === "verify") && (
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
              {mode !== "forgot" && mode !== "verify" && (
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
                {mode === "verify" && (
                  <button
                    type="button"
                    disabled={busy}
                    className="link quiet"
                    onClick={(e) => {
                      const form = new FormData(e.currentTarget.form!)
                      void attempt(async () => {
                        await sendCode(String(form.get("email")).trim())
                      })
                    }}
                  >
                    Send a new code
                  </button>
                )}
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
                {expired && mode === "signin" && (
                  <button
                    type="button"
                    className="link quiet"
                    disabled={busy}
                    onClick={() => {
                      if (!sure) return setSure(true)
                      state.leave()
                      dialog.current?.close()
                    }}
                  >
                    {sure
                      ? "Tap again to delete the unsent changes"
                      : "Sign out without saving"}
                  </button>
                )}
              </div>
            </form>
          )}
          {message && ((account && !expired) || needsChoice) && (
            <Alarm>{message}</Alarm>
          )}
        </div>
      </dialog>
    </>
  )
}
