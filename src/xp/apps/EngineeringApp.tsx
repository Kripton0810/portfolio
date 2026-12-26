import { EngineeringDiagrams } from "../../diagrams/EngineeringDiagrams"

export function EngineeringApp() {
  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Engineering</h1>
      <p className="xp-copy">These diagrams describe how I approach software design. They are not reconstructions of a specific client system.</p>
      <div style={{ marginTop: 12 }}>
        <EngineeringDiagrams palette="xp" />
      </div>
    </div>
  )
}
