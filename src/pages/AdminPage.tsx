import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { siteContent } from "../content/site"
import type { SiteContent } from "../content/types"
import { apiEnabled, apiFetch, apiUrl } from "../lib/api"

const TOKEN_KEY = "sd-admin-token"

type DraftResponse = { draft: SiteContent; published: SiteContent }
type ContactMessage = {
  id: number
  name: string
  email: string
  topic: string
  message: string
  createdAt: string
}

type VisitorNote = {
  id: number
  name: string
  note: string
  createdAt: string
}

export function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? "")
  const [email, setEmail] = useState("admin@local.dev")
  const [password, setPassword] = useState("")
  const [draft, setDraft] = useState<SiteContent>(siteContent)
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [notes, setNotes] = useState<VisitorNote[]>([])
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const enabled = apiEnabled()

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])

  useEffect(() => {
    if (!token || !enabled) return
    apiFetch<DraftResponse>("/api/admin/content", { headers: authHeaders })
      .then((payload) => setDraft(payload.draft))
      .catch(() => {
        setToken("")
        localStorage.removeItem(TOKEN_KEY)
      })
    apiFetch<ContactMessage[]>("/api/admin/messages", { headers: authHeaders })
      .then(setMessages)
      .catch(() => setMessages([]))
    apiFetch<VisitorNote[]>("/api/admin/notes", { headers: authHeaders })
      .then(setNotes)
      .catch(() => setNotes([]))
  }, [token, enabled, authHeaders])

  async function login(event: FormEvent) {
    event.preventDefault()
    setError("")
    try {
      const result = await apiFetch<{ accessToken: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem(TOKEN_KEY, result.accessToken)
      setToken(result.accessToken)
      setStatus("Signed in.")
    } catch {
      setError("Login failed. Check the API, email, and password.")
    }
  }

  async function save() {
    setError("")
    try {
      await apiFetch("/api/admin/content", {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(draft),
      })
      setStatus("Draft saved.")
    } catch {
      setError("Could not save the draft.")
    }
  }

  async function publish() {
    setError("")
    try {
      await save()
      await apiFetch("/api/admin/publish", { method: "POST", headers: authHeaders })
      setStatus("Published. The public site will read this content when the API is available.")
    } catch {
      setError("Could not publish.")
    }
  }

  async function upload(file: File, assign: (url: string) => void) {
    const body = new FormData()
    body.append("file", file)
    const response = await fetch(apiUrl("/api/admin/upload"), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    })
    if (!response.ok) throw new Error("Upload failed")
    const payload = (await response.json()) as { url: string }
    assign(payload.url)
    setStatus("File uploaded. Save the draft to keep the new URL.")
  }

  if (!enabled) {
    return (
      <main className="shell py-20 pt-28">
        <p className="label text-accent">Admin</p>
        <h1 className="display mt-4 text-4xl font-semibold">API is not connected</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-copy">
          The public portfolio can run from bundled placeholder content. The admin panel needs the NestJS API and MySQL. Set `VITE_API_URL`, start the backend, then return here.
        </p>
        <Link to="/" className="mt-8 inline-flex min-h-11 items-center border border-ink px-4">
          Back to site
        </Link>
      </main>
    )
  }

  if (!token) {
    return (
      <main className="shell max-w-xl py-20 pt-28">
        <p className="label text-accent">Admin</p>
        <h1 className="display mt-4 text-4xl font-semibold">Sign in</h1>
        <form onSubmit={login} className="mt-8 grid gap-4">
          <label className="grid gap-2 text-sm">
            Email
            <input className="min-h-11 border border-rule bg-night px-3" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            Password
            <input
              type="password"
              className="min-h-11 border border-rule bg-night px-3"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button className="min-h-11 border border-ink px-4 text-ink" type="submit">
            Sign in
          </button>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
        </form>
      </main>
    )
  }

  return (
    <main className="shell py-12 pt-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label text-accent">Admin</p>
          <h1 className="display mt-2 text-4xl font-semibold">Content editor</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="min-h-11 border border-ink px-4" onClick={save}>
            Save draft
          </button>
          <button type="button" className="min-h-11 border border-ink px-4 text-ink" onClick={publish}>
            Publish
          </button>
          <button
            type="button"
            className="min-h-11 px-4 text-copy"
            onClick={() => {
              localStorage.removeItem(TOKEN_KEY)
              setToken("")
            }}
          >
            Sign out
          </button>
        </div>
      </div>
      {status ? <p className="mt-4 text-sm text-accent">{status}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

      <section className="mt-10 grid gap-4 border-t border-rule pt-8">
        <h2 className="display text-2xl font-semibold">Profile</h2>
        <label className="grid gap-2 text-sm">
          Availability
          <input
            className="min-h-11 border border-rule bg-night px-3"
            value={draft.contact.availability}
            onChange={(event) => setDraft({ ...draft, contact: { ...draft.contact, availability: event.target.value } })}
          />
        </label>
        <label className="grid gap-2 text-sm">
          Supporting line
          <textarea
            className="min-h-24 border border-rule bg-night p-3"
            value={draft.supporting}
            onChange={(event) => setDraft({ ...draft, supporting: event.target.value })}
          />
        </label>
      </section>

      <section className="mt-10 grid gap-4 border-t border-rule pt-8 md:grid-cols-2">
        <h2 className="display text-2xl font-semibold md:col-span-2">Contact</h2>
        {(["email", "linkedin", "github", "resumeUrl"] as const).map((key) => (
          <label key={key} className="grid gap-2 text-sm">
            {key}
            <input
              className="min-h-11 border border-rule bg-night px-3"
              value={draft.contact[key].value}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    [key]: { value: event.target.value, placeholder: event.target.value.trim().length === 0 },
                  },
                })
              }
            />
          </label>
        ))}
        <label className="grid gap-2 text-sm md:col-span-2">
          Resume upload
          <input
            type="file"
            accept=".pdf"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return
              upload(file, (url) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, resumeUrl: { value: url, placeholder: false } },
                }),
              ).catch(() => setError("Resume upload failed."))
            }}
          />
        </label>
      </section>

      <section className="mt-10 border-t border-rule pt-8">
        <h2 className="display text-2xl font-semibold">Experience</h2>
        <div className="mt-6 space-y-6">
          {draft.experience.map((item, index) => (
            <article key={item.id} className="grid gap-3 border border-rule p-4">
              <label className="grid gap-2 text-sm">
                Period
                <input
                  className="min-h-11 border border-rule bg-night px-3"
                  value={item.period}
                  onChange={(event) => {
                    const experience = [...draft.experience]
                    experience[index] = { ...item, period: event.target.value }
                    setDraft({ ...draft, experience })
                  }}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Summary
                <textarea
                  className="min-h-20 border border-rule bg-night p-3"
                  value={item.summary}
                  onChange={(event) => {
                    const experience = [...draft.experience]
                    experience[index] = { ...item, summary: event.target.value }
                    setDraft({ ...draft, experience })
                  }}
                />
              </label>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-rule pt-8">
        <h2 className="display text-2xl font-semibold">Projects</h2>
        <div className="mt-6 space-y-8">
          {draft.projects.map((project, index) => (
            <article key={project.slug} className="grid gap-3 border border-rule p-4">
              <p className="label text-accent">{project.name}</p>
              <label className="grid gap-2 text-sm">
                Summary
                <textarea
                  className="min-h-20 border border-rule bg-night p-3"
                  value={project.summary}
                  onChange={(event) => {
                    const projects = [...draft.projects]
                    projects[index] = { ...project, summary: event.target.value }
                    setDraft({ ...draft, projects })
                  }}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Role
                <input
                  className="min-h-11 border border-rule bg-night px-3"
                  value={project.role.value}
                  onChange={(event) => {
                    const projects = [...draft.projects]
                    projects[index] = { ...project, role: { value: event.target.value, placeholder: false } }
                    setDraft({ ...draft, projects })
                  }}
                />
              </label>
              {(["businessProblem", "technicalChallenge", "architecture", "implementation", "decisions", "results", "lessons"] as const).map((field) => (
                <label key={field} className="grid gap-2 text-sm">
                  {field}
                  <textarea
                    className="min-h-16 border border-rule bg-night p-3"
                    value={project[field].value}
                    onChange={(event) => {
                      const projects = [...draft.projects]
                      projects[index] = { ...project, [field]: { value: event.target.value, placeholder: false } }
                      setDraft({ ...draft, projects })
                    }}
                  />
                </label>
              ))}
              <label className="grid gap-2 text-sm">
                Hero image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    upload(file, (url) => {
                      const projects = [...draft.projects]
                      projects[index] = {
                        ...project,
                        heroImage: { ...project.heroImage, src: url, placeholder: false, caption: undefined },
                      }
                      setDraft({ ...draft, projects })
                    }).catch(() => setError("Image upload failed."))
                  }}
                />
              </label>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-rule pt-8">
        <h2 className="display text-2xl font-semibold">Messages</h2>
        <p className="mt-3 text-sm text-copy">
          Messages sent through the public contact form. The sender gets a thank-you email, and a copy is sent to the notify address when mail is configured.
        </p>
        <div className="mt-6 space-y-4">
          {messages.length === 0 ? <p className="text-sm text-copy">No messages yet.</p> : null}
          {messages.map((item) => (
            <article key={item.id} className="border border-rule p-4">
              <p className="text-sm text-accent">{item.topic}</p>
              <h3 className="mt-2 text-lg font-semibold">{item.name}</h3>
              <p className="mt-1 text-sm text-copy">{item.email}</p>
              <p className="mt-3 text-sm leading-relaxed">{item.message}</p>
              <p className="mt-3 text-xs text-copy">{new Date(item.createdAt).toLocaleString()}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-rule pt-8">
        <h2 className="display text-2xl font-semibold">Visitor notes</h2>
        <p className="mt-3 text-sm text-copy">Anonymous notes left from the public Leave a note form. They stay private.</p>
        <div className="mt-6 space-y-4">
          {notes.length === 0 ? <p className="text-sm text-copy">No notes yet.</p> : null}
          {notes.map((item) => (
            <article key={item.id} className="border border-rule p-4">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className="mt-3 text-sm leading-relaxed">{item.note}</p>
              <p className="mt-3 text-xs text-copy">{new Date(item.createdAt).toLocaleString()}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
