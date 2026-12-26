import { useContent } from "../../lib/content"
import { publishedAchievements } from "../published"
import { XpMedia } from "./XpMedia"

export function AchievementsApp() {
  const { content } = useContent()
  const items = publishedAchievements(content)

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Achievements</h1>
      <p className="xp-copy">Verified academic results, published products, and career milestones. No unpublished certificates are shown.</p>
      {items.length === 0 ? (
        <p className="xp-empty">No verified achievements are published yet.</p>
      ) : (
        <div className="xp-achieve-grid">
          {items.map((item) => (
            <article key={item.id} className="xp-group">
              <p className="xp-muted">
                {item.category} · {item.year.value}
              </p>
              <h2 className="xp-h2">{item.title}</h2>
              <p className="xp-copy">{item.summary.value}</p>
              {!item.image.placeholder ? <XpMedia asset={item.image} className="xp-achieve-shot" /> : null}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
