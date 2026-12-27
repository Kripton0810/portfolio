import { FormEvent, useState } from "react"
import { useContent } from "../../lib/content"
import { askClippy } from "../../assistant/askClippy"

type Line = { from: "me" | "sd"; text: string }

export function MessengerApp() {
  const { content } = useContent()
  const [draft, setDraft] = useState("")
  const [lines, setLines] = useState<Line[]>([
    { from: "sd", text: `${content.name} is online. Send a message, or ask for a career tip.` },
  ])

  function send(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    const reply = askClippy(text, content)
    setLines((current) => [...current, { from: "me", text }, { from: "sd", text: reply.text }])
    setDraft("")
  }

  return (
    <div className="xp-messenger">
      <div className="xp-messenger-head">
        <strong>{content.name}</strong>
        <span>Online</span>
      </div>
      <div className="xp-messenger-log">
        {lines.map((line, index) => (
          <p key={index} className={`is-${line.from}`}>
            <strong>{line.from === "me" ? "You" : content.name} says:</strong> {line.text}
          </p>
        ))}
      </div>
      <form className="xp-messenger-form" onSubmit={send}>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={3} placeholder="Type a message" />
        <button type="submit" className="xp-btn xp-btn-primary">
          Send
        </button>
      </form>
    </div>
  )
}
