import { useEffect, useMemo, useState } from "react"
import { useContent } from "../../lib/content"
import { XpMedia } from "./XpMedia"
import { projectRank } from "../published"

type ViewMode = "grid" | "list"
type SortMode = "featured" | "name" | "category"
type FilterMode = "all" | "public" | "client" | "system"

export function WorkApp({ onOpenCase }: { onOpenCase: (slug: string, name: string) => void }) {
  const { content } = useContent()
  const [selected, setSelected] = useState<string | null>(content.projects[0]?.slug ?? null)
  const [query, setQuery] = useState("")
  const [view, setView] = useState<ViewMode>("grid")
  const [sort, setSort] = useState<SortMode>("featured")
  const [filter, setFilter] = useState<FilterMode>("all")
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches)

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const onChange = () => setMobile(media.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  const projects = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return content.projects
      .filter((project) => {
        if (filter === "public" && !(project.liveUrl && !project.liveUrl.placeholder)) return false
        if (filter === "client" && project.statusLabel !== "Client project") return false
        if (filter === "system" && project.status !== "enterprise") return false
        if (!needle) return true
        return [project.name, project.category, project.summary, project.statusLabel].join(" ").toLowerCase().includes(needle)
      })
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name)
        if (sort === "category") return a.category.localeCompare(b.category)
        return projectRank(a) - projectRank(b) || a.index.localeCompare(b.index)
      })
  }, [content.projects, filter, query, sort])

  const current = projects.find((project) => project.slug === selected) ?? projects[0] ?? null
  const featured = content.projects.filter((project) => project.liveUrl && !project.liveUrl.placeholder)

  function open(slug: string, name: string) {
    onOpenCase(slug, name)
  }

  return (
    <div className="xp-explorer">
      <div className="xp-toolbar">
        <label className="xp-search">
          <span className="sr-only">Search projects</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" />
        </label>
        <label>
          Filter
          <select value={filter} onChange={(event) => setFilter(event.target.value as FilterMode)}>
            <option value="all">All work</option>
            <option value="public">Public products</option>
            <option value="client">Client projects</option>
            <option value="system">Client systems</option>
          </select>
        </label>
        <label>
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
            <option value="featured">Featured first</option>
            <option value="name">Name</option>
            <option value="category">Category</option>
          </select>
        </label>
        <div className="xp-view-toggle" role="group" aria-label="View">
          <button type="button" className={`xp-btn ${view === "grid" ? "xp-btn-primary" : ""}`} onClick={() => setView("grid")}>
            Grid
          </button>
          <button type="button" className={`xp-btn ${view === "list" ? "xp-btn-primary" : ""}`} onClick={() => setView("list")}>
            Details
          </button>
        </div>
      </div>

      {featured.length && filter === "all" && !query ? (
        <div className="xp-featured">
          {featured.map((project) => (
            <button
              key={project.slug}
              type="button"
              className="xp-featured-card"
              onClick={() => open(project.slug, project.name)}
            >
              <XpMedia asset={project.heroImage} className="xp-featured-shot" />
              <span>
                <strong>{project.name}</strong>
                <em>{project.statusLabel}</em>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className={`xp-explorer-body ${view === "list" ? "is-list" : ""}`}>
        {projects.length === 0 ? (
          <p className="xp-empty">No projects match that search.</p>
        ) : view === "grid" ? (
          <div className="xp-folder xp-folder-rich">
            {projects.map((project) => (
              <button
                key={project.slug}
                type="button"
                className={`xp-file xp-file-rich ${project.liveUrl && !project.liveUrl.placeholder ? "is-public" : ""}`}
                aria-selected={current?.slug === project.slug}
                onClick={() => {
                  if (mobile) {
                    open(project.slug, project.name)
                    return
                  }
                  setSelected(project.slug)
                }}
                onDoubleClick={() => open(project.slug, project.name)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") open(project.slug, project.name)
                }}
              >
                <XpMedia asset={project.heroImage} className="xp-file-shot" />
                <span>{project.name}</span>
                <small>{project.category}</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="xp-detail-list">
            {projects.map((project) => (
              <button
                key={project.slug}
                type="button"
                className="xp-detail-row"
                aria-selected={current?.slug === project.slug}
                onClick={() => setSelected(project.slug)}
                onDoubleClick={() => open(project.slug, project.name)}
              >
                <XpMedia asset={project.heroImage} className="xp-detail-shot" />
                <span>
                  <strong>{project.name}</strong>
                  <em>
                    {project.category} · {project.statusLabel}
                  </em>
                  <small>{project.summary}</small>
                </span>
              </button>
            ))}
          </div>
        )}

        {current ? (
          <aside className="xp-preview">
            <XpMedia asset={current.heroImage} className="xp-preview-shot" />
            <p className="xp-muted">
              {current.index} · {current.statusLabel}
            </p>
            <h2 className="xp-h2">{current.name}</h2>
            <p className="xp-copy">{current.summary}</p>
            <p className="xp-copy">
              <strong>Contribution.</strong> {current.role.value}
            </p>
            <div className="xp-chip-row">
              {current.stack.map((item) => (
                <span key={item} className="xp-chip">
                  {item}
                </span>
              ))}
            </div>
            <button type="button" className="xp-btn xp-btn-primary" onClick={() => open(current.slug, current.name)}>
              Open case study
            </button>
          </aside>
        ) : null}
      </div>
    </div>
  )
}
