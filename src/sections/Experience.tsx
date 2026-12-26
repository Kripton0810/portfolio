import { useRef } from "react"
import { useContent } from "../lib/content"
import { gsap, useGSAP } from "../motion/register"

export function Experience() {
  const { content } = useContent()
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-progress]",
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: 0.5 },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="experience" ref={root} className="border-b border-rule bg-night">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Experience</h2>
          <p className="mt-4 text-copy">{content.yearsNote} The focus is the work behind the brand: ownership, systems, and delivery.</p>
        </div>

        <div className="relative mt-14 grid gap-10 lg:grid-cols-[24px_minmax(0,1fr)]">
          <div className="relative hidden lg:block">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-rule" />
            <div data-progress className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-accent" />
          </div>
          <div className="space-y-6">
            {content.experience.map((item) => (
              <article key={item.id} data-reveal className="lift rounded-xl bg-panel p-6 md:p-8">
                <p className="text-sm text-accent">{item.period}</p>
                <h3 className="mt-3 text-2xl font-semibold">{item.title}</h3>
                <p className="mt-4 max-w-3xl leading-relaxed text-copy">{item.summary}</p>
                <ul className="mt-5 space-y-2 text-sm leading-relaxed">
                  {item.points.map((point) => (
                    <li key={point} className="border-l border-accent pl-4">
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
