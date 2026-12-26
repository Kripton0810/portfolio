import { useContent } from "../../lib/content"
import { contactTopics, displayContactValue, useContactForm } from "../../lib/contactForm"

export function ContactApp({ onOpenResume }: { onOpenResume: () => void }) {
  const { content } = useContent()
  const { contact } = content
  const form = useContactForm()

  const actions = [
    {
      label: "Email",
      value: contact.email.value,
      href: contact.email.placeholder ? undefined : `mailto:${contact.email.value}`,
      pending: contact.email.placeholder,
    },
    {
      label: "LinkedIn",
      value: contact.linkedin.value,
      href: contact.linkedin.placeholder ? undefined : contact.linkedin.value,
      pending: contact.linkedin.placeholder,
    },
    {
      label: "GitHub",
      value: contact.github.value,
      href: contact.github.placeholder ? undefined : contact.github.value,
      pending: contact.github.placeholder,
    },
    {
      label: "Resume",
      value: contact.resumeUrl.value,
      href: contact.resumeUrl.placeholder ? undefined : "resume",
      pending: contact.resumeUrl.placeholder,
    },
  ]

  return (
    <div className="xp-panel">
      <h1 className="xp-h1">Contact Me</h1>
      <p className="xp-copy">{contact.availability}</p>
      <p className="xp-copy">Send a note about a product, a system, or a collaboration. Email, LinkedIn, and GitHub are published below.</p>
      <form onSubmit={form.submit} className="xp-group" style={{ display: "grid", gap: 8 }}>
        <label className="xp-field">
          Name
          <input required minLength={2} maxLength={80} value={form.name} onChange={(event) => form.setName(event.target.value)} autoComplete="name" />
        </label>
        <label className="xp-field">
          Email
          <input required type="email" maxLength={190} value={form.email} onChange={(event) => form.setEmail(event.target.value)} autoComplete="email" />
        </label>
        <label className="xp-field">
          Conversation
          <select value={form.topic} onChange={(event) => form.setTopic(event.target.value as (typeof contactTopics)[number])}>
            {contactTopics.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="xp-field">
          Message
          <textarea required minLength={10} maxLength={2000} value={form.message} onChange={(event) => form.setMessage(event.target.value)} rows={5} />
        </label>
        <label className="sr-only" aria-hidden="true">
          Company
          <input tabIndex={-1} autoComplete="off" value={form.company} onChange={(event) => form.setCompany(event.target.value)} />
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" className="xp-btn xp-btn-primary" disabled={form.status === "sending"}>
            {form.status === "sending" ? "Sending…" : "Send message"}
          </button>
          {form.status === "sent" ? (
            <span>
              {form.emailed
                ? "Message received. A thank-you email is on its way, and I will respond soon."
                : "Message received. Thank you."}
            </span>
          ) : null}
          {form.status === "error" ? <span>{form.error}</span> : null}
        </div>
        <p className="xp-muted">After you send this form, a thank-you email goes to the address you entered. You can also write directly to the published email address.</p>
      </form>
      {actions.map((item) => (
        <div key={item.label} className="xp-group">
          <strong>{item.label}</strong>
          <div>
            {!item.pending && item.href === "resume" ? (
              <button type="button" className="xp-link" style={{ border: 0, background: "none", padding: 0 }} onClick={onOpenResume}>
                {displayContactValue(item.label, item.value)}
              </button>
            ) : !item.pending && item.href ? (
              <a className="xp-link" href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined}>
                {displayContactValue(item.label, item.value)}
              </a>
            ) : (
              <span>
                {displayContactValue(item.label, item.value)} {item.pending ? "· Placeholder" : ""}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
