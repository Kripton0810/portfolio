import { useState, type FormEvent } from "react"
import { apiEnabled, apiUrl } from "./api"

export function useNoteForm() {
  const [name, setName] = useState("")
  const [note, setNote] = useState("")
  const [company, setCompany] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!apiEnabled()) {
      setStatus("error")
      setError("Notes are not connected yet, so this note was not saved.")
      return
    }

    setStatus("sending")
    try {
      const response = await fetch(apiUrl("/api/notes"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, note, company }),
      })
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string | string[] } | null
        const detail = Array.isArray(payload?.message) ? payload.message[0] : payload?.message
        throw new Error(detail || "The note could not be saved. Please try again.")
      }
      setStatus("sent")
      setName("")
      setNote("")
      setCompany("")
    } catch (caught) {
      setStatus("error")
      setError(caught instanceof Error ? caught.message : "The note could not be saved. Please try again.")
    }
  }

  return { name, setName, note, setNote, company, setCompany, status, error, submit }
}
