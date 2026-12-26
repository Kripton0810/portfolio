import { useContent } from "../lib/content"
import { assetUrl } from "../lib/api"

export function Resume() {
  const { content } = useContent()
  const resume = content.contact.resumeUrl

  if (resume.placeholder) return null

  return (
    <section id="resume" className="border-b border-rule">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Resume</h2>
          <p className="mt-4 text-copy">View the current resume on this page.</p>
        </div>
        <iframe
          data-reveal
          src={`${assetUrl(resume.value)}#toolbar=0&navpanes=0&view=FitH`}
          title="Subhankar Dutta resume"
          className="mt-10 h-[78vh] min-h-[520px] w-full rounded-xl border border-rule bg-panel"
        />
      </div>
    </section>
  )
}
