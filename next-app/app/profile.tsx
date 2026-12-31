import { useState, type FormEvent } from "react"
import { ChevronRight } from "lucide-react"
import { levels, paths } from "./plans"
import {
  bestTests,
  characterLevel,
  dateKey,
  sessionsDone,
  type Progress,
} from "./planner"
import { MonthCalendar } from "./calendar"
import { Gauge } from "./hud"
import { Working } from "./effects"

export type Account = { id: string; email: string; name: string }
type View = "sheet" | "calendar" | "name" | "password"

// The signed-in account, laid out like a character sheet.
export function Profile({
  account,
  data,
  sync,
  busy,
  canSignOut,
  rename,
  changePassword,
  signOut,
}: {
  account: Account
  data: Progress
  sync: string
  busy: boolean
  canSignOut: boolean
  // Both resolve to true once the server accepted the change.
  rename: (name: string) => Promise<boolean>
  changePassword: (current: string, next: string) => Promise<boolean>
  signOut: () => void
}) {
  const [view, setView] = useState<View>("sheet")
  const [notice, setNotice] = useState("")
  const tests = bestTests(data)

  function show(next: View) {
    setNotice("")
    setView(next)
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const named = view === "name"
    const ok = named
      ? await rename(String(form.get("name")).trim())
      : await changePassword(
          String(form.get("current")),
          String(form.get("password"))
        )
    if (!ok) return
    setView("sheet")
    setNotice(
      named
        ? "Name changed."
        : "Password changed. Other devices sign out within minutes."
    )
  }
  function download() {
    const file = new Blob(
      [
        JSON.stringify(
          { name: account.name, email: account.email, progress: data },
          null,
          2
        ),
      ],
      { type: "application/json" }
    )
    const link = document.createElement("a")
    link.href = URL.createObjectURL(file)
    link.download = "highroad-progress.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }

  if (view === "calendar")
    return (
      <MonthCalendar
        data={data}
        today={dateKey(new Date())}
        back={() => show("sheet")}
      />
    )

  if (view !== "sheet")
    return (
      <form method="post" onSubmit={submit}>
        <h2 id="access-heading">
          {view === "name" ? "Change name" : "Change password"}
        </h2>
        {view === "name" ? (
          <label>
            Name
            <input
              name="name"
              defaultValue={account.name}
              autoComplete="nickname"
              maxLength={40}
              pattern=".*\S.*"
              title="Enter a name"
              enterKeyHint="done"
              required
            />
          </label>
        ) : (
          <>
            <input
              type="hidden"
              name="username"
              autoComplete="username"
              value={account.email}
              readOnly
            />
            <label>
              Current password
              <input
                name="current"
                type="password"
                autoComplete="current-password"
                maxLength={128}
                required
              />
            </label>
            <label>
              New password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                aria-describedby="password-rule"
                minLength={8}
                maxLength={128}
                enterKeyHint="done"
                required
              />
            </label>
            <small id="password-rule">
              At least 8 characters. Other devices sign out within minutes.
            </small>
          </>
        )}
        <div className="actions">
          <button className="primary" type="submit" disabled={busy}>
            {busy ? <Working>Saving</Working> : "Save"}
          </button>
          <button
            className="link"
            type="button"
            disabled={busy}
            onClick={() => show("sheet")}
          >
            Cancel
          </button>
        </div>
      </form>
    )

  return (
    <div className="character">
      <h2 id="access-heading">{account.name}</h2>
      <p className="character-line">
        <span>
          <small>Level</small> {characterLevel(data)}
        </span>
        <span>
          <small>Sessions</small> {sessionsDone(data)}
        </span>
        <span>
          <small>Books</small> {data.read.length}
        </span>
      </p>
      <ul className="character-skills">
        {paths.map((path) => (
          <li key={path}>
            <span>{path}</span>
            <b>{data.level[path] + 1}</b>
            <Gauge
              tone={path}
              label={path + " level"}
              value={data.level[path] + 1}
              total={levels[path].length}
            />
          </li>
        ))}
      </ul>
      {tests.length > 0 && (
        <dl className="character-tests" aria-label="Best MAX results">
          {tests.map((t) => (
            <div key={t.exercise}>
              <dt>{t.exercise}</dt>
              <dd>{t.kg ? t.kg + " kg × " + t.reps : t.reps + " reps"}</dd>
            </div>
          ))}
        </dl>
      )}
      <button
        type="button"
        className="link calendar-open"
        onClick={() => show("calendar")}
      >
        Calendar <ChevronRight size={17} aria-hidden />
      </button>
      <p className="character-account">
        {account.email}
        <small role="status">{notice || sync}</small>
      </p>
      <div className="character-links">
        <button type="button" className="link" onClick={() => show("name")}>
          Change name
        </button>
        <button type="button" className="link" onClick={() => show("password")}>
          Change password
        </button>
        <button type="button" className="link" onClick={download}>
          Download my data
        </button>
        <button
          type="button"
          className="link"
          disabled={busy || !canSignOut}
          onClick={signOut}
        >
          {busy ? <Working>Signing out</Working> : "Sign out"}
        </button>
      </div>
    </div>
  )
}
