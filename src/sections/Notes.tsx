import { useNoteForm } from "../lib/noteForm"

export function Notes() {
  const { name, setName, note, setNote, company, setCompany, status, error, submit } = useNoteForm()

  return (
    <section id="notes" className="bg-paper">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Leave a note</h2>
          <p className="mt-4 text-copy">
            Anyone can leave a short note here. A name is optional, and the note stays private.
          </p>
        </div>

        <form data-reveal onSubmit={submit} className="mx-auto mt-12 grid max-w-3xl gap-5 rounded-xl bg-panel p-6 md:p-8">
          <label className="grid gap-2 text-sm">
            Name <span className="text-copy">(optional)</span>
            <input
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-12 rounded-md border border-rule bg-night px-3 text-ink"
              autoComplete="nickname"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Note
            <textarea
              required
              minLength={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="min-h-32 rounded-md border border-rule bg-night p-3 text-ink"
            />
          </label>
          <label className="sr-only" aria-hidden="true">
            Company
            <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={status === "sending"}
              className="btn-fill inline-flex min-h-12 items-center rounded-md bg-accent px-6 text-sm font-semibold text-paper disabled:opacity-60"
            >
              {status === "sending" ? "Saving…" : "Leave note"}
            </button>
            {status === "sent" ? <p className="text-sm text-accent">Note received. Thank you.</p> : null}
            {status === "error" ? <p className="text-sm text-red-400">{error}</p> : null}
          </div>
        </form>
      </div>
    </section>
  )
}
