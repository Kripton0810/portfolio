import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { useContent } from "../lib/content"
import { MediaFrame } from "../components/ui"

export function Work() {
  const { content } = useContent()

  return (
    <section id="work" className="border-b border-rule">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Portfolio</h2>
          <p className="mt-4 text-copy">
            Personal projects and client work. Each project has a case study drawn from the published interface.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {content.projects.map((project) => (
            <article key={project.slug} data-reveal className="lift overflow-hidden rounded-xl bg-panel">
              <MediaFrame asset={project.heroImage} className="aspect-[2/1]" imgClassName="h-full w-full object-cover object-top" />
              <div className="p-6">
                <p className="text-sm text-accent">{project.category}</p>
                <h3 className="mt-2 text-2xl font-semibold">{project.name}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-copy">{project.summary}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={`/work/${project.slug}`}
                    className="btn-fill inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-paper"
                  >
                    Open case study
                    <ArrowUpRight size={16} />
                  </Link>
                  {project.liveUrl && !project.liveUrl.placeholder ? (
                    <a
                      href={project.liveUrl.href}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-line inline-flex min-h-11 items-center rounded-md border border-rule px-4 text-sm font-medium"
                    >
                      {project.liveUrl.label}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
