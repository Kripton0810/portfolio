import { useState, type FormEvent } from "react"
import { apiEnabled, apiUrl } from "./api"

export const contactTopics = ["Product collaboration", "Engineering conversation", "Applied AI", "Other"] as const

export type ContactTopic = (typeof contactTopics)[number]

export function displayContactValue(label: string, value: string) {
  if (label === "Resume") return "View resume"
  if (label === "LinkedIn" || label === "GitHub") {
    return value.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")
  }
  return value
}

export function useContactForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [topic, setTopic] = useState<ContactTopic>("Product collaboration")
  const [message, setMessage] = useState("")
  const [company, setCompany] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")
  const [emailed, setEmailed] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!apiEnabled()) {
      setStatus("error")
      setError("The contact form is not connected yet, so this message was not sent.")
      return
    }

    setStatus("sending")
    try {
      const response = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, company }),
      })
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string | string[] } | null
        const detail = Array.isArray(payload?.message) ? payload.message[0] : payload?.message
        throw new Error(detail || "The message could not be sent. Please try again.")
      }
      const payload = (await response.json().catch(() => null)) as { emailed?: boolean } | null
      setEmailed(Boolean(payload?.emailed))
      setStatus("sent")
      setName("")
      setEmail("")
      setTopic("Product collaboration")
      setMessage("")
      setCompany("")
    } catch (caught) {
      setStatus("error")
      setError(caught instanceof Error ? caught.message : "The message could not be sent. Please try again.")
    }
  }

  return {
    name,
    setName,
    email,
    setEmail,
    topic,
    setTopic,
    message,
    setMessage,
    company,
    setCompany,
    status,
    error,
    emailed,
    submit,
  }
}
