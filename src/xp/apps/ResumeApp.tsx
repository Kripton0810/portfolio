import { useContent } from "../../lib/content"
import { assetUrl } from "../../lib/api"

export function ResumeApp() {
  const { content } = useContent()
  const resume = content.contact.resumeUrl

  if (resume.placeholder) {
    return (
      <div className="xp-panel">
        <h1 className="xp-h1">Resume</h1>
        <p className="xp-copy">Profile document pending</p>
      </div>
    )
  }

  return (
    <div className="xp-panel" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h1 className="xp-h1">Resume</h1>
      <p className="xp-copy">View the current resume on this page.</p>
      <iframe
        src={`${assetUrl(resume.value)}#toolbar=0&navpanes=0&view=FitH`}
        title="Subhankar Dutta resume"
        style={{ flex: 1, minHeight: 360, width: "100%", marginTop: 8, border: "1px solid #7f9db9", background: "#fff" }}
      />
    </div>
  )
}
