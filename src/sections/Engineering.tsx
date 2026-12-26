import { EngineeringDiagrams } from "../diagrams/EngineeringDiagrams"

export function Engineering() {
  return (
    <section id="engineering" className="border-b border-rule">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Engineering</h2>
          <p className="mt-4 text-copy">
            These diagrams describe how I approach software design. They are not reconstructions of a specific client system.
          </p>
        </div>
        <div data-reveal className="mt-12 min-w-0">
          <EngineeringDiagrams />
        </div>
      </div>
    </section>
  )
}
