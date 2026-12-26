import { useContent } from "../../lib/content"
import { publishedArticles } from "../published"
import { XpMedia } from "./XpMedia"

export function WritingApp() {
  const { content } = useContent()
  const articles = publishedArticles(content)

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Writing</h1>
      {articles.length === 0 ? (
        <p className="xp-empty">No engineering articles are published yet.</p>
      ) : (
        articles.map((article) => (
          <div key={article.id} className="xp-group">
            <XpMedia asset={article.thumbnail} />
            <p className="xp-muted" style={{ marginTop: 8 }}>
              {article.category}
            </p>
            <h2 className="xp-h2">{article.title}</h2>
            <p className="xp-copy">{article.excerpt}</p>
            <p className="xp-copy">
              {article.date.value} · {article.readingTime}
            </p>
          </div>
        ))
      )}
    </div>
  )
}
