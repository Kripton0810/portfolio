import { Blocks, Brain, Database, Layers3, Server, Workflow } from "lucide-react"

export const services = [
  [Server, "Backend systems", "APIs, data models, and workflows that stay reliable after launch."],
  [Layers3, "Full-stack products", "Interfaces and services built together when a product needs both."],
  [Database, "Data and integrations", "Clear persistence and third-party connections with failure cases kept visible."],
  [Blocks, "Architecture", "Boundaries, contracts, and structure that remain understandable as the system grows."],
  [Workflow, "Delivery ownership", "Module ownership through planning, implementation, and release."],
  [Brain, "Applied AI", "Practical exploration of retrieval, agents, and review where accuracy matters."],
] as const

export function Services() {
  return (
    <section id="services" className="border-y border-rule bg-night">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Services</h2>
          <p className="mt-4 text-copy">Independent engineering practice: systems, products, and practical delivery.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map(([Icon, title, text]) => (
            <article key={title} data-reveal className="lift rounded-xl bg-panel p-7 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent transition-transform duration-300">
                <Icon size={24} />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-accent">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-copy">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
