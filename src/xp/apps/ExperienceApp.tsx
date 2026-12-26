import { useContent } from "../../lib/content"

export function ExperienceApp() {
  const { content } = useContent()

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Experience</h1>
      <p className="xp-copy">{content.yearsNote} The focus is the work behind the brand: ownership, systems, and delivery.</p>
      <ol className="xp-timeline">
        {content.experience.map((item) => (
          <li key={item.id} className="xp-timeline-item">
            <p className="xp-muted">{item.period}</p>
            <h2 className="xp-h2">{item.title}</h2>
            <p className="xp-copy">{item.summary}</p>
            <ul>
              {item.points.map((point) => (
                <li key={point} className="xp-copy">
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}
