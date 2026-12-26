import { useRef, useState } from "react"
import { Brain, Cloud, Database, LayoutTemplate, Server, type LucideIcon } from "lucide-react"
import { useContent } from "../lib/content"
import { publishedAchievements } from "../xp/published"
import { MediaFrame } from "../components/ui"
import { gsap, useGSAP } from "../motion/register"
import { scrollToTarget } from "../motion/SmoothScroll"

const skillIcons: Record<string, LucideIcon> = {
  backend: Server,
  frontend: LayoutTemplate,
  database: Database,
  infra: Cloud,
  ai: Brain,
}

export const values = [
  ["Product thinking", "Engineering is useful when it solves a business problem, not when it only closes a ticket."],
  ["Backend depth", "APIs, databases, integrations, and workflows that have to keep working after launch."],
  ["Full-stack execution", "I can move between interface, service, and infrastructure when a product needs that range."],
  ["Ownership", "I am comfortable owning a module and staying responsible for how it behaves in delivery."],
  ["Engineering discipline", "Maintainability, reliability, security, and performance are part of the work, not a later pass."],
  ["Applied AI", "I am actively building practical capability in LLMs, RAG, and agents — with human review where accuracy matters."],
] as const

export const capabilities = [
  ["01", "System thinking", "Designing systems with clear boundaries and maintainability."],
  ["02", "Product execution", "Turning requirements into reliable, usable products."],
  ["03", "Backend engineering", "Building APIs, integrations, data models, and workflows."],
  ["04", "Cross-stack ownership", "Working across frontend, backend, and infrastructure."],
  ["05", "AI-ready engineering", "Combining traditional software engineering with applied AI."],
] as const

export function About() {
  const { content } = useContent()
  const [capability, setCapability] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const { contact } = content

  useGSAP(
    () => {
      if (!panel.current) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          panel.current,
          { autoAlpha: 0.35, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
        )
      })
      return () => mm.revert()
    },
    { dependencies: [capability], revertOnUpdate: true },
  )

  return (
    <section id="about" className="border-b border-rule">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">About Me</h2>
          <p className="mt-4 text-copy">{content.roleLine}</p>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <img
            data-reveal
            src="/images/portrait.jpg"
            alt="Subhankar Dutta"
            width={576}
            height={1024}
            className="mx-auto aspect-[4/5] w-full max-w-sm object-cover object-[50%_18%]"
          />
          <div data-reveal>
            {content.summary.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-base leading-relaxed text-copy first:mt-0">
                {paragraph}
              </p>
            ))}
            <div className="mt-8">
              {contact.resumeUrl.placeholder ? (
                <span className="inline-flex min-h-12 items-center rounded-md border border-rule px-5 text-sm font-semibold text-copy">
                  Profile document pending
                </span>
              ) : (
                <a
                  href="/#resume"
                  className="btn-fill inline-flex min-h-12 items-center rounded-md bg-accent px-5 text-sm font-semibold text-paper"
                  onClick={(event) => {
                    event.preventDefault()
                    scrollToTarget("#resume")
                  }}
                >
                  View resume
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <h3 className="text-3xl font-semibold text-accent">Skills</h3>
            <p className="mt-3 text-copy">Professional tools and current exploration, listed separately.</p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {content.skills.map((group) => (
              <article key={group.id} data-reveal className="text-center">
                <SkillRing id={group.id} title={group.title} exploringOnly={group.professional.length === 0} />
                <h4 className="mt-4 text-lg font-semibold text-accent">{group.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-copy">
                  {group.professional.join(" · ") || "Exploring"}
                </p>
                {group.exploring.length ? (
                  <p className="mt-2 text-xs leading-relaxed text-copy/80">{group.exploring.join(" · ")}</p>
                ) : null}
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {values.map(([title, text]) => (
            <article key={title} data-reveal className="lift rounded-xl bg-panel p-6">
              <h3 className="text-xl font-semibold text-accent">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-copy">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-20">
          <h3 data-reveal className="text-center text-3xl font-semibold text-accent">What I bring</h3>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div data-reveal>
              {capabilities.map(([index, title, text], i) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => setCapability(i)}
                  className={`flex w-full items-start gap-5 border-t border-rule py-5 text-left transition-colors duration-300 ${capability === i ? "text-ink" : "text-copy hover:text-ink"}`}
                >
                  <span className="text-3xl font-semibold text-accent">{index}</span>
                  <span>
                    <span className="block text-xl font-semibold">{title}</span>
                    <span className="mt-2 block text-sm leading-relaxed">{text}</span>
                  </span>
                </button>
              ))}
            </div>
            <div ref={panel} className="flex min-h-[240px] items-end rounded-xl bg-panel p-8">
              <div>
                <p className="text-sm text-accent">{capabilities[capability][0]}</p>
                <p className="mt-4 text-3xl font-semibold">{capabilities[capability][1]}</p>
                <p className="mt-4 max-w-sm leading-relaxed text-copy">{capabilities[capability][2]}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h3 data-reveal className="text-3xl font-semibold text-accent">Education</h3>
            <div className="mt-6 space-y-8">
              {content.education.map((item) => (
                <article key={item.id} data-reveal className="lift rounded-xl bg-panel p-6">
                  <div className="flex items-start gap-4">
                    {!item.logo.placeholder ? (
                      <MediaFrame asset={item.logo} className="size-16 shrink-0" imgClassName="h-full w-full object-cover" />
                    ) : null}
                    <div>
                      <p className="text-sm text-copy">{item.year}</p>
                      <h4 className="mt-2 text-xl font-semibold">{item.degree}</h4>
                      <p className="mt-2 text-copy">{item.institution}</p>
                      <p className="mt-1 text-sm">{item.detail}</p>
                    </div>
                  </div>
                  {!item.certificate.placeholder ? <MediaFrame asset={item.certificate} className="mt-5 aspect-[16/7]" /> : null}
                </article>
              ))}
            </div>
          </div>
          <div>
            <h3 data-reveal className="text-3xl font-semibold text-accent">Achievements</h3>
            <p data-reveal className="mt-4 text-copy">Verified academic results, published products, and career milestones from this site.</p>
            <div className="mt-6 grid gap-4">
              {publishedAchievements(content).map((item) => (
                <article key={item.id} data-reveal className="lift rounded-xl bg-panel p-5">
                  <p className="text-sm text-accent">{item.category}</p>
                  <h4 className="mt-3 text-xl font-semibold">{item.title}</h4>
                  <p className="mt-2 text-sm text-copy">{item.year.value}</p>
                  <p className="mt-3 text-sm leading-relaxed text-copy">{item.summary.value}</p>
                  {!item.image.placeholder ? <MediaFrame asset={item.image} className="mt-4 aspect-[16/9]" /> : null}
                </article>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

function SkillRing({ id, title, exploringOnly }: { id: string; title: string; exploringOnly: boolean }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const progress = exploringOnly ? 0.55 : 1
  const Icon = skillIcons[id] ?? Server

  return (
    <div
      className="relative mx-auto size-28"
      data-ring
      data-progress={progress}
      role="img"
      aria-label={title}
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#2a2a2a" strokeWidth="7" />
        <circle
          data-ring-progress
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#ff7a1a"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-accent">
        <Icon size={28} strokeWidth={1.75} aria-hidden="true" />
      </span>
    </div>
  )
}
