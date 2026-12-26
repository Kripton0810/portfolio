import { useContent } from "../lib/content"
import { MediaFrame } from "../components/ui"

export function Writing() {
  const { content } = useContent()

  return (
    <section id="writing" className="border-b border-rule bg-night">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Writing</h2>
          <p className="mt-4 text-copy">
            Space for engineering articles, architecture notes, and AI experiments. Nothing is published here until a real piece exists.
          </p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {content.articles.filter((article) => !article.date.placeholder).length === 0 ? (
            <p data-reveal className="text-copy lg:col-span-3">No articles are published yet.</p>
          ) : (
            content.articles
              .filter((article) => !article.date.placeholder)
              .map((article) => (
            <article key={article.id} data-reveal className="lift flex flex-col overflow-hidden rounded-xl bg-panel">
              <MediaFrame asset={article.thumbnail} className="aspect-[16/10]" />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-sm text-accent">{article.category}</p>
                <h3 className="mt-3 text-xl font-semibold">{article.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-copy">{article.excerpt}</p>
                <p className="mt-5 text-sm text-copy">
                  {article.date.value} · {article.readingTime}
                </p>
              </div>
            </article>
              ))
          )}
        </div>
      </div>
    </section>
  )
}
