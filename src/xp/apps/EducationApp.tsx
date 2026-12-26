import { useContent } from "../../lib/content"

export function EducationApp() {
  const { content } = useContent()

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Education</h1>
      <p className="xp-copy">Published degrees, institutions, and academic results.</p>
      <ol className="xp-timeline">
        {content.education.map((item) => (
          <li key={item.id} className="xp-timeline-item">
            <p className="xp-muted">{item.year}</p>
            <h2 className="xp-h2">{item.degree}</h2>
            <p className="xp-copy">{item.institution}</p>
            <p className="xp-copy">
              <strong>{item.detail}</strong>
            </p>
            {item.highlights
              .filter((highlight) => !/pending/i.test(highlight))
              .map((highlight) => (
                <p key={highlight} className="xp-copy">
                  {highlight}
                </p>
              ))}
          </li>
        ))}
      </ol>
    </div>
  )
}
