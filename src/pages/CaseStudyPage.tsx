import { useEffect, useRef } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { useContent } from "../lib/content"
import { MediaFrame, PlaceholderNote } from "../components/ui"
import { Footer } from "../components/Footer"
import { gsap, useGSAP } from "../motion/register"

const fields = [
  ["businessProblem", "Business problem"],
  ["technicalChallenge", "Technical challenge"],
  ["architecture", "Architecture"],
  ["implementation", "Implementation"],
  ["decisions", "Engineering decisions"],
  ["results", "Results"],
  ["lessons", "Lessons learned"],
] as const

export function CaseStudyPage() {
  const { slug } = useParams()
  const { content } = useContent()
  const project = content.projects.find((item) => item.slug === slug)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  useGSAP(
    () => {
      if (!project) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-case-hero] > *", {
          autoAlpha: 0,
          y: 20,
          stagger: 0.07,
          duration: 0.6,
          ease: "power2.out",
        })
        gsap.utils.toArray<HTMLElement>("[data-case-block]").forEach((block) => {
          gsap.fromTo(
            block,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
              immediateRender: false,
              scrollTrigger: { trigger: block, start: "top 88%", once: true },
            },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [slug, project?.slug], revertOnUpdate: true },
  )

  if (!project) {
    return (
      <main className="shell py-24 pt-28">
        <h1 className="display text-4xl font-semibold">Case study not found</h1>
        <Link to="/#work" className="mt-6 inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={16} /> Back to work
        </Link>
      </main>
    )
  }

  return (
    <div ref={root}>
      <main id="main" className="pt-[78px]">
        <section className="border-b border-rule">
          <div data-case-hero className="shell py-12 lg:py-16">
            <Link to="/#work" className="inline-flex min-h-11 items-center gap-2 text-sm text-copy transition-colors duration-300 hover:text-ink">
              <ArrowLeft size={16} /> Selected work
            </Link>
            <p className="label mt-8 text-accent">
              {project.index} · {project.statusLabel}
            </p>
            <h1 className="display mt-4 text-[clamp(2.6rem,7vw,6rem)] leading-[0.92] font-semibold">{project.name}</h1>
            <p className="mt-4 text-lg text-copy">{project.category}</p>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed">{project.summary}</p>
            <dl className="mt-10 grid gap-6 border-t border-rule pt-8 sm:grid-cols-3">
              <div>
                <dt className="label text-copy">Role</dt>
                <dd className="mt-2">
                  <PlaceholderNote field={project.role} />
                </dd>
              </div>
              <div>
                <dt className="label text-copy">Stack</dt>
                <dd className="mt-2">{project.stack.join(" · ")}</dd>
              </div>
              <div>
                <dt className="label text-copy">Links</dt>
                <dd className="mt-2 flex flex-col gap-2">
                  {project.liveUrl && !project.liveUrl.placeholder ? (
                    <a href={project.liveUrl.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-accent">
                      {project.liveUrl.label} <ArrowUpRight size={14} />
                    </a>
                  ) : (
                    <span className="text-copy">No public live URL</span>
                  )}
                  {project.githubUrl && !project.githubUrl.placeholder && project.githubUrl.href ? (
                    <a href={project.githubUrl.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-accent">
                      GitHub <ArrowUpRight size={14} />
                    </a>
                  ) : (
                    <span className="text-copy">Source not published</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="border-b border-rule">
          <div data-case-block className="shell py-10">
            <MediaFrame asset={project.heroImage} className="aspect-[16/8]" imgClassName="h-full w-full object-cover object-top" />
            {project.screenshots.length ? (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {project.screenshots.map((shot) => (
                  <MediaFrame key={shot.src} asset={shot} className="aspect-[16/10]" imgClassName="h-full w-full object-cover object-top" />
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section>
          <div className="shell grid gap-10 py-16 lg:grid-cols-[240px_minmax(0,1fr)]">
            <p className="label text-accent">Case notes</p>
            <div className="space-y-10">
              {fields.map(([key, label]) => (
                <article key={key} data-case-block className="border-t border-rule pt-6">
                  <h2 className="display text-3xl font-semibold">{label}</h2>
                  <p className="mt-4 max-w-3xl leading-relaxed text-copy">
                    <PlaceholderNote field={project[key]} />
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
