import { services } from "../../sections/Services"

export function ServicesApp() {
  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Services</h1>
      <p className="xp-copy">Independent engineering practice: systems, products, and practical delivery.</p>
      {services.map(([, title, text]) => (
        <div key={title} className="xp-group">
          <h2 className="xp-h2">{title}</h2>
          <p className="xp-copy">{text}</p>
        </div>
      ))}
    </div>
  )
}
