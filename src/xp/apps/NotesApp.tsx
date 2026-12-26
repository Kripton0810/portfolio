import { useNoteForm } from "../../lib/noteForm"

export function NotesApp() {
  const form = useNoteForm()

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Leave a note</h1>
      <p className="xp-copy">Anyone can leave a short note here. A name is optional, and the note stays private.</p>
      <form onSubmit={form.submit} className="xp-group" style={{ display: "grid", gap: 8 }}>
        <label className="xp-field">
          Name (optional)
          <input maxLength={80} value={form.name} onChange={(event) => form.setName(event.target.value)} autoComplete="nickname" />
        </label>
        <label className="xp-field">
          Note
          <textarea
            required
            minLength={3}
            maxLength={1000}
            value={form.note}
            onChange={(event) => form.setNote(event.target.value)}
            rows={6}
          />
        </label>
        <label className="sr-only" aria-hidden="true">
          Company
          <input tabIndex={-1} autoComplete="off" value={form.company} onChange={(event) => form.setCompany(event.target.value)} />
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" className="xp-btn xp-btn-primary" disabled={form.status === "sending"}>
            {form.status === "sending" ? "Saving…" : "Leave note"}
          </button>
          {form.status === "sent" ? <span>Note received. Thank you.</span> : null}
          {form.status === "error" ? <span>{form.error}</span> : null}
        </div>
      </form>
    </div>
  )
}
