import { FormEvent, useEffect, useId, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useContent } from "../lib/content"
import { isXpPath } from "../lib/design"
import { scrollToTarget } from "../motion/SmoothScroll"
import { askClippy, clippyPrompts, type ClippyAction, type ClippyReply } from "./askClippy"
import "./clippy.css"

type ChatLine = { id: number; from: "clippy" | "you"; text: string; reply?: ClippyReply }

function ClippyFigure({ talking }: { talking: boolean }) {
  return (
    <svg className={`clippy-figure ${talking ? "is-talking" : ""}`} viewBox="0 0 92 128" aria-hidden="true">
      <path
        d="M46 10c14 0 24 10 24 24v46c0 16-10 28-24 28S22 96 22 80V40c0-8 6-14 14-14s14 6 14 14v38c0 6-4 10-10 10s-10-4-10-10V46"
        fill="none"
        stroke="#8d8d8d"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M46 10c14 0 24 10 24 24v46c0 16-10 28-24 28S22 96 22 80V40c0-8 6-14 14-14s14 6 14 14v38c0 6-4 10-10 10s-10-4-10-10V46"
        fill="none"
        stroke="#d9d9d9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="34" cy="52" rx="9" ry="11" fill="#fff" stroke="#333" strokeWidth="1.5" />
      <ellipse cx="56" cy="52" rx="9" ry="11" fill="#fff" stroke="#333" strokeWidth="1.5" />
      <circle className="clippy-pupil" cx="36" cy="54" r="3.2" fill="#1a1a1a" />
      <circle className="clippy-pupil" cx="58" cy="54" r="3.2" fill="#1a1a1a" />
      <path d="M38 72c4 4 12 4 16 0" fill="none" stroke="#333" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Clippy() {
  const { content } = useContent()
  const location = useLocation()
  const navigate = useNavigate()
  const xp = isXpPath(location.pathname)
  const inputId = useId()
  const [open, setOpen] = useState(true)
  const [draft, setDraft] = useState("")
  const [lines, setLines] = useState<ChatLine[]>([
    {
      id: 1,
      from: "clippy",
      text: `Hi, I'm Clippy. It looks like you're visiting ${content.name}'s site. Ask me about his work, or say you want to chat with him.`,
    },
  ])
  const nextId = useRef(2)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.body.dataset.clippyOpen = open ? "true" : "false"
    return () => {
      delete document.body.dataset.clippyOpen
    }
  }, [open])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [lines, open])

  function runAction(action: ClippyAction) {
    if (action.type === "linkedin") {
      window.open(content.contact.linkedin.value, "_blank", "noreferrer")
      return
    }
    if (action.type === "github") {
      window.open(content.contact.github.value, "_blank", "noreferrer")
      return
    }
    if (action.type === "email") {
      window.location.href = `mailto:${content.contact.email.value}`
      return
    }
    if (xp) {
      window.dispatchEvent(new CustomEvent("sd-clippy", { detail: action }))
      return
    }
    if (action.type === "case") {
      navigate(`/work/${action.slug}`)
      return
    }
    const hash = action.id === "about" ? "#about" : `#${action.id}`
    if (location.pathname !== "/") {
      navigate(`/${hash}`)
      return
    }
    scrollToTarget(hash)
  }

  function pushReply(question: string) {
    const reply = askClippy(question, content)
    const youId = nextId.current++
    const clippyId = nextId.current++
    setLines((current) => [
      ...current,
      { id: youId, from: "you", text: question },
      { id: clippyId, from: "clippy", text: reply.text, reply },
    ])
    if (reply.action) {
      window.setTimeout(() => runAction(reply.action!), 450)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const question = draft.trim()
    if (!question) return
    setDraft("")
    setOpen(true)
    pushReply(question)
  }

  return (
    <div className={`clippy-root ${xp ? "is-xp" : "is-classic"} ${open ? "is-open" : ""}`}>
      {open ? (
        <section className="clippy-balloon" role="dialog" aria-label="Clippy assistant">
          <header className="clippy-balloon-head">
            <strong>Clippy</strong>
            <button type="button" className="clippy-close" aria-label="Hide Clippy" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="clippy-log" ref={scroller}>
            {lines.map((line) => (
              <div key={line.id} className={`clippy-line is-${line.from}`}>
                <p>{line.text}</p>
                {line.reply?.action ? (
                  <button type="button" className="clippy-action" onClick={() => runAction(line.reply!.action!)}>
                    {line.reply.actionLabel ?? "Open"}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <div className="clippy-prompts">
            {clippyPrompts.map((prompt) => (
              <button key={prompt} type="button" onClick={() => pushReply(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
          <form className="clippy-form" onSubmit={onSubmit}>
            <label className="sr-only" htmlFor={inputId}>
              Ask Clippy
            </label>
            <input
              id={inputId}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask Clippy about Subhankar"
              autoComplete="off"
            />
            <button type="submit">Ask</button>
          </form>
        </section>
      ) : null}
      <button
        type="button"
        className="clippy-avatar"
        aria-expanded={open}
        aria-label={open ? "Clippy is listening" : "Show Clippy"}
        onClick={() => setOpen((value) => !value)}
      >
        <ClippyFigure talking={open} />
      </button>
    </div>
  )
}
