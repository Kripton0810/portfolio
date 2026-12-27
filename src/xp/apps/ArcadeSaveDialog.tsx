import { useState, type FormEvent } from "react"
import { readVisitor } from "../../lib/arcade"

export function ArcadeSaveDialog({
  title,
  detail,
  actionLabel,
  onSkip,
  onSave,
}: {
  title: string
  detail: string
  actionLabel: string
  onSkip: () => void
  onSave: (input: { name: string; email: string }) => Promise<void>
}) {
  const visitor = readVisitor()
  const [name, setName] = useState(visitor.name)
  const [email, setEmail] = useState(visitor.email)
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [error, setError] = useState("")

  async function submit(event: FormEvent) {
    event.preventDefault()
    setStatus("saving")
    setError("")
    try {
      await onSave({ name: name.trim(), email: email.trim() })
      setStatus("saved")
    } catch (caught) {
      setStatus("error")
      setError(caught instanceof Error ? caught.message : "Could not save.")
    }
  }

  return (
    <div className="xp-arcade-save" role="dialog" aria-label={title}>
      <strong>{title}</strong>
      <p>{detail}</p>
      {status === "saved" ? (
        <p>Saved. It will be here the next time you visit.</p>
      ) : (
        <form onSubmit={submit}>
          <label>
            Name (optional)
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
          </label>
          <label>
            Email (optional)
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={190} />
          </label>
          <div className="xp-arcade-save-actions">
            <button type="submit" className="xp-btn xp-btn-primary" disabled={status === "saving"}>
              {status === "saving" ? "Saving…" : actionLabel}
            </button>
            <button type="button" className="xp-btn" onClick={onSkip}>
              Not now
            </button>
          </div>
          {status === "error" ? <p>{error}</p> : null}
        </form>
      )}
      {status === "saved" ? (
        <button type="button" className="xp-btn" onClick={onSkip}>
          Close
        </button>
      ) : null}
    </div>
  )
}
