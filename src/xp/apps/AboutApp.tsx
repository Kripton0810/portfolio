import { useState } from "react"
import { capabilities, values } from "../../sections/About"
import { useContent } from "../../lib/content"
import { identityLine } from "../published"

export function AboutApp({
  onOpenResume,
  onOpenContact,
  onOpenWork,
  onOpenExperience,
  onOpenEducation,
}: {
  onOpenResume: () => void
  onOpenContact: () => void
  onOpenWork: () => void
  onOpenExperience: () => void
  onOpenEducation: () => void
}) {
  const { content } = useContent()
  const { contact } = content
  const [capability, setCapability] = useState(0)
  const stats = [
    ["2022", "Engineering since"],
    [String(content.projects.length).padStart(2, "0"), "Selected projects"],
    ["Open", "For collaborations"],
  ] as const

  return (
    <div className="xp-panel">
      <div className="xp-identity">
        <img src="/images/portrait.jpg" alt="Subhankar Dutta" />
        <div>
          <p className="xp-muted">Hi I am</p>
          <h1 className="xp-h1">{content.name}</h1>
          <p className="xp-identity-line">{identityLine}</p>
          <p className="xp-copy">{content.roleLine}</p>
          <p className="xp-copy">{content.supporting}</p>
          <div className="xp-actions">
            <button type="button" className="xp-btn xp-btn-primary" onClick={onOpenContact}>
              Contact Me
            </button>
            <button type="button" className="xp-btn" onClick={onOpenWork}>
              View work
            </button>
            <button type="button" className="xp-btn" onClick={onOpenExperience}>
              Experience
            </button>
            {!contact.resumeUrl.placeholder ? (
              <button type="button" className="xp-btn" onClick={onOpenResume}>
                View resume
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="xp-stat-row">
        {stats.map(([value, label]) => (
          <div key={label} className="xp-group">
            <strong>{value}</strong>
            <div className="xp-muted">{label}</div>
          </div>
        ))}
      </div>

      <div className="xp-group">
        <h2 className="xp-h2">What I build</h2>
        {content.summary.map((paragraph) => (
          <p key={paragraph} className="xp-copy">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="xp-group">
        <h2 className="xp-h2">What I bring to a team</h2>
        {values.map(([title, text]) => (
          <p key={title} className="xp-copy">
            <strong>{title}.</strong> {text}
          </p>
        ))}
      </div>

      <div className="xp-group">
        <h2 className="xp-h2">Technical expertise</h2>
        <p className="xp-copy">Professional tools and current exploration, listed separately.</p>
        {content.skills.map((group) => (
          <p key={group.id} className="xp-copy">
            <strong>{group.title}.</strong> {group.professional.length ? group.professional.join(" · ") : "Exploring"}
            {group.professional.length && group.exploring.length ? ` · Exploring: ${group.exploring.join(" · ")}` : ""}
            {!group.professional.length && group.exploring.length ? `: ${group.exploring.join(" · ")}` : ""}
          </p>
        ))}
      </div>

      <div className="xp-group">
        <h2 className="xp-h2">Engineering philosophy</h2>
        {capabilities.map(([index, title, text], i) => (
          <button
            key={title}
            type="button"
            className="xp-start-item"
            onClick={() => setCapability(i)}
            style={{ background: capability === i ? "#c1d2ee" : "transparent" }}
          >
            <strong>{index}</strong>
            <span>
              {title} — {text}
            </span>
          </button>
        ))}
      </div>

      <div className="xp-actions">
        <button type="button" className="xp-btn" onClick={onOpenEducation}>
          Open Education
        </button>
      </div>
    </div>
  )
}
