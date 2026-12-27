import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { siteContent } from "../content/site"
import type { AchievementItem, ArticleItem, EducationItem, ExperienceItem, Project, SiteContent, SkillGroup } from "../content/types"
import { apiEnabled, apiFetch, apiUrl, assetUrl } from "../lib/api"
import "./admin.css"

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
type ArcadeScore = {
  id: number
  visitorId: string
  name: string
  email: string
  game: string
  score: number
  createdAt: string
}
type ArcadeDrawing = {
  id: number
  visitorId: string
  name: string
  email: string
  url: string
  createdAt: string
}

const sections = [
  { id: "profile", label: "Profile" },
  { id: "contact", label: "Contact" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
  { id: "writing", label: "Writing" },
  { id: "skills", label: "Skills" },
  { id: "messages", label: "Messages" },
  { id: "notes", label: "Notes" },
  { id: "scores", label: "Scores" },
  { id: "drawings", label: "Drawings" },
] as const

type SectionId = (typeof sections)[number]["id"]

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="admin-field">
      {label}
      {children}
    </label>
  )
}

export function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? "")
  const [email, setEmail] = useState("admin@local.dev")
  const [password, setPassword] = useState("")
  const [draft, setDraft] = useState<SiteContent>(siteContent)
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [notes, setNotes] = useState<VisitorNote[]>([])
  const [scores, setScores] = useState<ArcadeScore[]>([])
  const [drawings, setDrawings] = useState<ArcadeDrawing[]>([])
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [section, setSection] = useState<SectionId>("profile")
  const [navOpen, setNavOpen] = useState(false)
  const enabled = apiEnabled()

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])
  const current = sections.find((item) => item.id === section) ?? sections[0]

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
    apiFetch<{ scores: ArcadeScore[]; drawings: ArcadeDrawing[] }>("/api/admin/arcade", { headers: authHeaders })
      .then((payload) => {
        setScores(payload.scores)
        setDrawings(payload.drawings.map((item) => ({ ...item, url: assetUrl(item.url) })))
      })
      .catch(() => {
        setScores([])
        setDrawings([])
      })
  }, [token, enabled, authHeaders])

  async function removeScore(id: number) {
    setError("")
    try {
      await apiFetch(`/api/admin/arcade/scores/${id}`, { method: "DELETE", headers: authHeaders })
      setScores((current) => current.filter((item) => item.id !== id))
      setStatus("Score removed.")
    } catch {
      setError("Could not remove that score.")
    }
  }

  async function removeDrawing(id: number) {
    setError("")
    try {
      await apiFetch(`/api/admin/arcade/drawings/${id}`, { method: "DELETE", headers: authHeaders })
      setDrawings((current) => current.filter((item) => item.id !== id))
      setStatus("Drawing removed.")
    } catch {
      setError("Could not remove that drawing.")
    }
  }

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

  function signOut() {
    localStorage.removeItem(TOKEN_KEY)
    setToken("")
  }

  if (!enabled) {
    return (
      <main className="admin-root admin-offline">
        <p className="label text-accent">Admin</p>
        <h1 className="display mt-4 text-4xl font-semibold">API is not connected</h1>
        <p className="admin-muted mt-4">
          The public portfolio can run from bundled placeholder content. The admin panel needs the NestJS API and MySQL. Set `VITE_API_URL`, start the backend, then return here.
        </p>
        <Link to="/" className="mt-8 inline-flex min-h-11 items-center">
          Back to site
        </Link>
      </main>
    )
  }

  if (!token) {
    return (
      <main className="admin-root admin-login">
        <p className="label text-accent">Admin</p>
        <h1 className="display mt-4 text-4xl font-semibold">Sign in</h1>
        <form onSubmit={login} className="admin-stack mt-8">
          <Field label="Email">
            <input value={email} onChange={(event) => setEmail(event.target.value)} />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          <button type="submit">Sign in</button>
          {error ? <p className="admin-error">{error}</p> : null}
        </form>
      </main>
    )
  }

  return (
    <div className="admin-root admin-shell">
      <aside className={`admin-side ${navOpen ? "is-open" : ""}`}>
        <div className="admin-brand">
          <p>Admin desk</p>
          <h1>Content</h1>
        </div>
        {sections.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`admin-nav-btn ${section === item.id ? "is-active" : ""}`}
            onClick={() => {
              setSection(item.id)
              setNavOpen(false)
            }}
          >
            {item.label}
          </button>
        ))}
        <Link to="/" className="admin-nav-btn">
          Back to site
        </Link>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <div className="admin-actions">
            <button type="button" className="admin-menu-btn" onClick={() => setNavOpen((value) => !value)}>
              Menu
            </button>
            <h2>{current.label}</h2>
          </div>
          <div className="admin-actions">
            <button type="button" onClick={save}>
              Save draft
            </button>
            <button type="button" className="is-primary" onClick={publish}>
              Publish
            </button>
            <button type="button" onClick={signOut}>
              Sign out
            </button>
          </div>
        </header>
        {status ? <p className="admin-status">{status}</p> : null}
        {error ? <p className="admin-error">{error}</p> : null}
        <div className="admin-body">
          {section === "profile" ? <ProfileEditor draft={draft} setDraft={setDraft} /> : null}
          {section === "contact" ? <ContactEditor draft={draft} setDraft={setDraft} upload={upload} /> : null}
          {section === "experience" ? <ExperienceEditor draft={draft} setDraft={setDraft} /> : null}
          {section === "education" ? <EducationEditor draft={draft} setDraft={setDraft} upload={upload} /> : null}
          {section === "projects" ? <ProjectsEditor draft={draft} setDraft={setDraft} upload={upload} /> : null}
          {section === "achievements" ? <AchievementsEditor draft={draft} setDraft={setDraft} upload={upload} /> : null}
          {section === "writing" ? <WritingEditor draft={draft} setDraft={setDraft} /> : null}
          {section === "skills" ? <SkillsEditor draft={draft} setDraft={setDraft} /> : null}
          {section === "messages" ? <MessagesInbox messages={messages} /> : null}
          {section === "notes" ? <NotesInbox notes={notes} /> : null}
          {section === "scores" ? <ScoresInbox scores={scores} onRemove={removeScore} /> : null}
          {section === "drawings" ? <DrawingsInbox drawings={drawings} onRemove={removeDrawing} /> : null}
        </div>
      </div>
    </div>
  )
}

function ProfileEditor({ draft, setDraft }: { draft: SiteContent; setDraft: (value: SiteContent) => void }) {
  return (
    <div className="admin-stack">
      <Field label="Name">
        <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
      </Field>
      <Field label="Role line">
        <input value={draft.roleLine} onChange={(event) => setDraft({ ...draft, roleLine: event.target.value })} />
      </Field>
      <Field label="Supporting line">
        <textarea value={draft.supporting} onChange={(event) => setDraft({ ...draft, supporting: event.target.value })} />
      </Field>
      <Field label="Availability">
        <input
          value={draft.contact.availability}
          onChange={(event) => setDraft({ ...draft, contact: { ...draft.contact, availability: event.target.value } })}
        />
      </Field>
      <Field label="Location note">
        <textarea value={draft.locationNote} onChange={(event) => setDraft({ ...draft, locationNote: event.target.value })} />
      </Field>
      <Field label="Years note">
        <textarea value={draft.yearsNote} onChange={(event) => setDraft({ ...draft, yearsNote: event.target.value })} />
      </Field>
      {draft.summary.map((paragraph, index) => (
        <Field key={index} label={`Summary ${index + 1}`}>
          <textarea
            value={paragraph}
            onChange={(event) => {
              const summary = [...draft.summary]
              summary[index] = event.target.value
              setDraft({ ...draft, summary })
            }}
          />
        </Field>
      ))}
    </div>
  )
}

function ContactEditor({
  draft,
  setDraft,
  upload,
}: {
  draft: SiteContent
  setDraft: (value: SiteContent) => void
  upload: (file: File, assign: (url: string) => void) => Promise<void>
}) {
  return (
    <div className="admin-grid two">
      {(["email", "linkedin", "github", "resumeUrl"] as const).map((key) => (
        <Field key={key} label={key}>
          <input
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
        </Field>
      ))}
      <Field label="Resume upload">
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
            )
          }}
        />
      </Field>
    </div>
  )
}

function ExperienceEditor({ draft, setDraft }: { draft: SiteContent; setDraft: (value: SiteContent) => void }) {
  function update(index: number, next: ExperienceItem) {
    const experience = [...draft.experience]
    experience[index] = next
    setDraft({ ...draft, experience })
  }

  return (
    <div className="admin-stack">
      {draft.experience.map((item, index) => (
        <article key={item.id} className="admin-card">
          <Field label="Title">
            <input value={item.title} onChange={(event) => update(index, { ...item, title: event.target.value })} />
          </Field>
          <Field label="Period">
            <input value={item.period} onChange={(event) => update(index, { ...item, period: event.target.value })} />
          </Field>
          <Field label="Summary">
            <textarea value={item.summary} onChange={(event) => update(index, { ...item, summary: event.target.value })} />
          </Field>
          <Field label="Points, one per line">
            <textarea
              value={item.points.join("\n")}
              onChange={(event) => update(index, { ...item, points: event.target.value.split("\n") })}
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function EducationEditor({
  draft,
  setDraft,
  upload,
}: {
  draft: SiteContent
  setDraft: (value: SiteContent) => void
  upload: (file: File, assign: (url: string) => void) => Promise<void>
}) {
  function update(index: number, next: EducationItem) {
    const education = [...draft.education]
    education[index] = next
    setDraft({ ...draft, education })
  }

  return (
    <div className="admin-stack">
      {draft.education.map((item, index) => (
        <article key={item.id} className="admin-card">
          <Field label="Degree">
            <input value={item.degree} onChange={(event) => update(index, { ...item, degree: event.target.value })} />
          </Field>
          <Field label="Institution">
            <input value={item.institution} onChange={(event) => update(index, { ...item, institution: event.target.value })} />
          </Field>
          <div className="admin-grid two">
            <Field label="Year">
              <input value={item.year} onChange={(event) => update(index, { ...item, year: event.target.value })} />
            </Field>
            <Field label="Detail">
              <input value={item.detail} onChange={(event) => update(index, { ...item, detail: event.target.value })} />
            </Field>
          </div>
          <Field label="Highlights, one per line">
            <textarea
              value={item.highlights.join("\n")}
              onChange={(event) => update(index, { ...item, highlights: event.target.value.split("\n") })}
            />
          </Field>
          <Field label="Certificate upload">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                upload(file, (url) => update(index, { ...item, certificate: { ...item.certificate, src: url, placeholder: false } }))
              }}
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function ProjectsEditor({
  draft,
  setDraft,
  upload,
}: {
  draft: SiteContent
  setDraft: (value: SiteContent) => void
  upload: (file: File, assign: (url: string) => void) => Promise<void>
}) {
  function update(index: number, next: Project) {
    const projects = [...draft.projects]
    projects[index] = next
    setDraft({ ...draft, projects })
  }

  return (
    <div className="admin-stack">
      {draft.projects.map((project, index) => (
        <article key={project.slug} className="admin-card">
          <p className="label text-accent">{project.name}</p>
          <Field label="Summary">
            <textarea value={project.summary} onChange={(event) => update(index, { ...project, summary: event.target.value })} />
          </Field>
          <Field label="Role">
            <input
              value={project.role.value}
              onChange={(event) => update(index, { ...project, role: { value: event.target.value, placeholder: false } })}
            />
          </Field>
          {(["businessProblem", "technicalChallenge", "architecture", "implementation", "decisions", "results", "lessons"] as const).map(
            (field) => (
              <Field key={field} label={field}>
                <textarea
                  value={project[field].value}
                  onChange={(event) => update(index, { ...project, [field]: { value: event.target.value, placeholder: false } })}
                />
              </Field>
            ),
          )}
          <Field label="Hero image">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                upload(file, (url) =>
                  update(index, {
                    ...project,
                    heroImage: { ...project.heroImage, src: url, placeholder: false, caption: undefined },
                  }),
                )
              }}
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function AchievementsEditor({
  draft,
  setDraft,
  upload,
}: {
  draft: SiteContent
  setDraft: (value: SiteContent) => void
  upload: (file: File, assign: (url: string) => void) => Promise<void>
}) {
  function update(index: number, next: AchievementItem) {
    const achievements = [...draft.achievements]
    achievements[index] = next
    setDraft({ ...draft, achievements })
  }

  return (
    <div className="admin-stack">
      {draft.achievements.map((item, index) => (
        <article key={item.id} className="admin-card">
          <Field label="Title">
            <input value={item.title} onChange={(event) => update(index, { ...item, title: event.target.value })} />
          </Field>
          <div className="admin-grid two">
            <Field label="Category">
              <input value={item.category} onChange={(event) => update(index, { ...item, category: event.target.value })} />
            </Field>
            <Field label="Year">
              <input
                value={item.year.value}
                onChange={(event) => update(index, { ...item, year: { value: event.target.value, placeholder: false } })}
              />
            </Field>
          </div>
          <Field label="Summary">
            <textarea
              value={item.summary.value}
              onChange={(event) => update(index, { ...item, summary: { value: event.target.value, placeholder: false } })}
            />
          </Field>
          <Field label="Image upload">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                upload(file, (url) => update(index, { ...item, image: { ...item.image, src: url, placeholder: false } }))
              }}
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function WritingEditor({ draft, setDraft }: { draft: SiteContent; setDraft: (value: SiteContent) => void }) {
  function update(index: number, next: ArticleItem) {
    const articles = [...draft.articles]
    articles[index] = next
    setDraft({ ...draft, articles })
  }

  function addArticle() {
    const article: ArticleItem = {
      id: `article-${Date.now()}`,
      title: "New article",
      category: "Engineering",
      date: { value: "", placeholder: true },
      readingTime: "",
      excerpt: "",
      href: { value: "", placeholder: true },
      thumbnail: { src: "", alt: "Article thumbnail", placeholder: true },
    }
    setDraft({ ...draft, articles: [...draft.articles, article] })
  }

  return (
    <div className="admin-stack">
      <p className="admin-muted">Add a published article when a real piece exists. Empty writing stays unpublished on the public site.</p>
      <button type="button" className="admin-add" onClick={addArticle}>
        Add article
      </button>
      {draft.articles.length === 0 ? <p className="admin-muted">No articles yet.</p> : null}
      {draft.articles.map((item, index) => (
        <article key={item.id} className="admin-card">
          <Field label="Title">
            <input value={item.title} onChange={(event) => update(index, { ...item, title: event.target.value })} />
          </Field>
          <div className="admin-grid two">
            <Field label="Category">
              <input value={item.category} onChange={(event) => update(index, { ...item, category: event.target.value })} />
            </Field>
            <Field label="Date">
              <input
                value={item.date.value}
                onChange={(event) => update(index, { ...item, date: { value: event.target.value, placeholder: event.target.value.trim().length === 0 } })}
              />
            </Field>
          </div>
          <Field label="Excerpt">
            <textarea value={item.excerpt} onChange={(event) => update(index, { ...item, excerpt: event.target.value })} />
          </Field>
          <Field label="Link">
            <input
              value={item.href.value}
              onChange={(event) => update(index, { ...item, href: { value: event.target.value, placeholder: event.target.value.trim().length === 0 } })}
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function SkillsEditor({ draft, setDraft }: { draft: SiteContent; setDraft: (value: SiteContent) => void }) {
  function update(index: number, next: SkillGroup) {
    const skills = [...draft.skills]
    skills[index] = next
    setDraft({ ...draft, skills })
  }

  return (
    <div className="admin-stack">
      {draft.skills.map((group, index) => (
        <article key={group.id} className="admin-card">
          <Field label="Group">
            <input value={group.title} onChange={(event) => update(index, { ...group, title: event.target.value })} />
          </Field>
          <Field label="Professional, comma separated">
            <input
              value={group.professional.join(", ")}
              onChange={(event) =>
                update(index, {
                  ...group,
                  professional: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                })
              }
            />
          </Field>
          <Field label="Exploring, comma separated">
            <input
              value={group.exploring.join(", ")}
              onChange={(event) =>
                update(index, {
                  ...group,
                  exploring: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                })
              }
            />
          </Field>
        </article>
      ))}
    </div>
  )
}

function MessagesInbox({ messages }: { messages: ContactMessage[] }) {
  return (
    <div className="admin-stack">
      <p className="admin-muted">
        Messages sent through the public contact form. The sender gets a thank-you email, and a copy is sent to the notify address when SMTP is configured.
      </p>
      {messages.length === 0 ? <p className="admin-muted">No messages yet.</p> : null}
      {messages.map((item) => (
        <article key={item.id} className="admin-card">
          <p className="label text-accent">{item.topic}</p>
          <h3>{item.name}</h3>
          <p className="admin-muted">{item.email}</p>
          <p>{item.message}</p>
          <p className="admin-muted">{new Date(item.createdAt).toLocaleString()}</p>
        </article>
      ))}
    </div>
  )
}

function NotesInbox({ notes }: { notes: VisitorNote[] }) {
  return (
    <div className="admin-stack">
      <p className="admin-muted">Anonymous notes left from the public Leave a note form. They stay private.</p>
      {notes.length === 0 ? <p className="admin-muted">No notes yet.</p> : null}
      {notes.map((item) => (
        <article key={item.id} className="admin-card">
          <h3>{item.name}</h3>
          <p>{item.note}</p>
          <p className="admin-muted">{new Date(item.createdAt).toLocaleString()}</p>
        </article>
      ))}
    </div>
  )
}

function ScoresInbox({ scores, onRemove }: { scores: ArcadeScore[]; onRemove: (id: number) => void }) {
  return (
    <div className="admin-stack">
      <p className="admin-muted">Saved arcade scores from the XP games. Email is optional and stays private.</p>
      {scores.length === 0 ? <p className="admin-muted">No scores yet.</p> : null}
      {scores.map((item) => (
        <article key={item.id} className="admin-card">
          <p className="label text-accent">{item.game}</p>
          <h3>
            {item.name} · {item.game === "minesweeper" ? `${item.score}s` : item.score}
          </h3>
          <p className="admin-muted">{item.email || "No email"}</p>
          <p className="admin-muted">{new Date(item.createdAt).toLocaleString()}</p>
          <button type="button" onClick={() => onRemove(item.id)}>
            Remove
          </button>
        </article>
      ))}
    </div>
  )
}

function DrawingsInbox({ drawings, onRemove }: { drawings: ArcadeDrawing[]; onRemove: (id: number) => void }) {
  return (
    <div className="admin-stack">
      <p className="admin-muted">Paint drawings saved from the XP desktop. Remove a drawing to take it off the public gallery.</p>
      {drawings.length === 0 ? <p className="admin-muted">No drawings yet.</p> : null}
      {drawings.map((item) => (
        <article key={item.id} className="admin-card">
          <h3>{item.name}</h3>
          <p className="admin-muted">{item.email || "No email"}</p>
          <img src={item.url} alt={`Drawing by ${item.name}`} className="admin-drawing" />
          <p className="admin-muted">{new Date(item.createdAt).toLocaleString()}</p>
          <button type="button" onClick={() => onRemove(item.id)}>
            Remove
          </button>
        </article>
      ))}
    </div>
  )
}
