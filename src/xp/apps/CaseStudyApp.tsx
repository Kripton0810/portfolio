import { useRef } from "react"
import { useContent } from "../../lib/content"
import { gsap, ScrollTrigger, useGSAP } from "../../motion/register"
import { stackNote } from "../published"
import { XpMedia, XpPlaceholder } from "./XpMedia"

const fields = [
  ["businessProblem", "Business problem"],
  ["technicalChallenge", "Technical challenge"],
  ["architecture", "Architecture overview"],
  ["implementation", "Solution implemented"],
  ["decisions", "Engineering decisions"],
  ["results", "Published outcome"],
  ["lessons", "Lessons learned"],
] as const

export function CaseStudyApp({ slug, onBack }: { slug: string; onBack: () => void }) {
  const { content } = useContent()
  const project = content.projects.find((item) => item.slug === slug)
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const scroller = root.current?.closest(".xp-window-body")
      if (!scroller || !project) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-case-block]").forEach((block) => {
          gsap.fromTo(
            block,
            { autoAlpha: 0, y: 16 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.35,
              ease: "power2.out",
              immediateRender: false,
              scrollTrigger: { trigger: block, scroller, start: "top 92%", once: true },
            },
          )
        })
        ScrollTrigger.refresh()
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [slug, project?.slug], revertOnUpdate: true },
  )

  if (!project) {
    return (
      <div className="xp-panel">
        <h1 className="xp-h1">Case study not found</h1>
        <button type="button" className="xp-btn" onClick={onBack}>
          Back to work
        </button>
      </div>
    )
  }

  return (
    <div className="xp-panel" ref={root}>
      <button type="button" className="xp-btn" onClick={onBack}>
        Selected work
      </button>
      <p className="xp-muted" style={{ marginTop: 12 }}>
        {project.index} · {project.statusLabel}
      </p>
      <h1 className="xp-h1">{project.name}</h1>
      <p className="xp-copy">{project.category}</p>
      <p className="xp-copy">{project.summary}</p>
      <XpMedia asset={project.heroImage} className="xp-case-hero" />
      <div className="xp-group" data-case-block>
        <p>
          <strong>Engineering contribution.</strong> <XpPlaceholder field={project.role} />
        </p>
        <p className="xp-copy">
          <strong>Published capabilities.</strong> {project.stack.join(" · ")}
        </p>
        <p className="xp-muted">{stackNote(project)}</p>
        <p className="xp-copy">
          <strong>Links.</strong>{" "}
          {project.liveUrl && !project.liveUrl.placeholder ? (
            <a className="xp-link" href={project.liveUrl.href} target="_blank" rel="noreferrer">
              {project.liveUrl.label}
            </a>
          ) : (
            "No public live URL"
          )}
          {" · "}
          {project.githubUrl && !project.githubUrl.placeholder && project.githubUrl.href ? (
            <a className="xp-link" href={project.githubUrl.href} target="_blank" rel="noreferrer">
              GitHub
            </a>
          ) : (
            "Source not published"
          )}
        </p>
      </div>
      {project.screenshots.map((shot) => (
        <XpMedia key={shot.src} asset={shot} />
      ))}
      <div className="xp-group">
        <h2 className="xp-h2">Case notes</h2>
        {fields.map(([key, label]) => (
          <div key={key} className="xp-copy" data-case-block>
            <strong>{label}</strong>
            <div>
              <XpPlaceholder field={project[key]} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
