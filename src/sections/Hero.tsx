import type { ReactNode } from "react"
import { Mail } from "lucide-react"
import { useContent } from "../lib/content"
import { scrollToTarget } from "../motion/SmoothScroll"

export function Hero() {
  const { content } = useContent()
  const { contact } = content
  const stats = [
    ["2022", "Engineering since"],
    [String(content.projects.length).padStart(2, "0"), "Selected projects"],
    ["Open", "For collaborations"],
  ] as const

  return (
    <section id="hero" className="relative overflow-hidden pt-[78px]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div data-hero-glow className="absolute top-[12%] right-[4%] h-[28rem] w-[28rem] rounded-full bg-accent/30 blur-[110px]" />
        <div data-hero-glow-soft className="absolute top-[38%] left-[6%] h-[18rem] w-[18rem] rounded-full bg-accent/15 blur-[90px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(255,122,26,0.16),transparent_42%)]" />
      </div>
      <div className="shell relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div data-hero-copy>
          <p data-hero-item className="text-base text-copy">Hi I am</p>
          <p data-hero-item className="mt-1 text-xl font-medium">{content.name}</p>
          <p data-hero-item className="mt-2 text-sm tracking-[0.16em] text-copy uppercase">Independent engineering brand</p>
          <h1 data-hero-item className="mt-3 text-[clamp(2.3rem,4.4vw,3.7rem)] leading-[1.08] font-bold text-accent">
            Senior Software Engineer
          </h1>

          <div data-hero-item className="mt-6 flex items-center gap-3">
            <SocialIcon label="Email" pending={contact.email.placeholder} href={contact.email.placeholder ? undefined : `mailto:${contact.email.value}`}>
              <Mail size={16} />
            </SocialIcon>
            <SocialIcon label="LinkedIn" pending={contact.linkedin.placeholder} href={contact.linkedin.placeholder ? undefined : contact.linkedin.value}>
              <LinkedInMark />
            </SocialIcon>
            <SocialIcon label="GitHub" pending={contact.github.placeholder} href={contact.github.placeholder ? undefined : contact.github.value}>
              <GitHubMark />
            </SocialIcon>
          </div>

          <p data-hero-item className="mt-6 max-w-xl text-base leading-relaxed text-copy">{content.supporting}</p>

          <div data-hero-item className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToTarget("#contact")}
              className="btn-fill inline-flex min-h-12 items-center rounded-md bg-accent px-6 text-sm font-semibold text-paper"
            >
              Contact Me
            </button>
            <button
              type="button"
              onClick={() => scrollToTarget("#work")}
              className="btn-line inline-flex min-h-12 items-center rounded-md border border-rule px-6 text-sm font-semibold text-ink"
            >
              View work
            </button>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {stats.map(([value, label]) => (
              <div key={label} data-hero-stat>
                <p className="text-3xl font-semibold text-accent">{value}</p>
                <p className="mt-1 text-sm text-copy">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div data-hero-portrait className="relative mx-auto w-full max-w-md">
          <img
            src="/images/portrait-cutout.png"
            alt="Subhankar Dutta"
            width={404}
            height={871}
            className="relative mx-auto h-auto max-h-[640px] w-full object-contain grayscale"
          />
        </div>
      </div>
    </section>
  )
}

function SocialIcon({
  children,
  href,
  label,
  pending,
}: {
  children: ReactNode
  href?: string
  label: string
  pending: boolean
}) {
  const className =
    "inline-flex size-9 items-center justify-center rounded-full border border-rule text-copy transition-colors duration-300 hover:border-accent hover:text-accent"

  if (!pending && href) {
    return (
      <a href={href} aria-label={label} className={`${className} hover:border-accent hover:text-accent`} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>
        {children}
      </a>
    )
  }

  return (
    <span className={className} title={`${label} pending`} aria-label={`${label} pending`}>
      {children}
    </span>
  )
}

function LinkedInMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.5 9H4v11h2.5V9ZM5.25 4A1.5 1.5 0 1 0 5.26 7 1.5 1.5 0 0 0 5.25 4ZM20 13.4c0-2.7-1.4-4.4-3.9-4.4-1.5 0-2.5.7-3 1.6V9H10.7c0 .9 0 11 0 11H13v-6.1c0-.3 0-.7.1-1 .3-.7.9-1.5 2-1.5 1.4 0 2 1.1 2 2.6V20H20v-6.6Z" />
    </svg>
  )
}

function GitHubMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.71.11 2.51.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.76c0 .26.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}
