import { useContent } from "../lib/content"
import { contactTopics, displayContactValue, useContactForm } from "../lib/contactForm"

const topics = contactTopics

function Action({
  label,
  value,
  href,
  pending,
}: {
  label: string
  value: string
  href?: string
  pending: boolean
}) {
  const content = (
    <>
      <span className="text-sm text-accent">{label}</span>
      <span className="mt-3 block break-all text-lg tracking-tight md:text-2xl">{displayContactValue(label, value)}</span>
      {pending ? <span className="mt-3 inline-block rounded-md border border-rule px-2 py-1 text-xs text-copy">Placeholder</span> : null}
    </>
  )

  if (!pending && href) {
    return (
      <a href={href} data-reveal className="lift rounded-xl bg-panel p-6 hover:text-accent" target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>
        {content}
      </a>
    )
  }

  return <div data-reveal className="lift rounded-xl bg-panel p-6">{content}</div>
}

export function Contact() {
  const { content } = useContent()
  const { contact } = content
  const { name, setName, email, setEmail, topic, setTopic, message, setMessage, company, setCompany, status, error, emailed, submit } =
    useContactForm()

  return (
    <section id="contact" className="bg-night">
      <div className="shell py-20">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold text-accent">Contact Me</h2>
          <p className="mt-4 text-copy">{contact.availability}</p>
          <p className="mt-3 text-sm text-copy">
            Send a note about a product, a system, or a collaboration. Email, LinkedIn, and GitHub are published below.
          </p>
        </div>

        <form data-reveal onSubmit={submit} className="mx-auto mt-12 grid max-w-3xl gap-5 rounded-xl bg-panel p-6 md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="grid gap-2 text-sm">
              Name
              <input
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="min-h-12 rounded-md border border-rule bg-night px-3 text-ink"
                autoComplete="name"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Email
              <input
                required
                type="email"
                maxLength={190}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-h-12 rounded-md border border-rule bg-night px-3 text-ink"
                autoComplete="email"
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm">
            Conversation
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value as (typeof topics)[number])}
              className="min-h-12 rounded-md border border-rule bg-night px-3 text-ink"
            >
              {topics.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm">
            Message
            <textarea
              required
              minLength={10}
              maxLength={2000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-h-36 rounded-md border border-rule bg-night p-3 text-ink"
            />
          </label>
          <label className="sr-only" aria-hidden="true">
            Company
            <input
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={status === "sending"}
              className="btn-fill inline-flex min-h-12 items-center rounded-md bg-accent px-6 text-sm font-semibold text-paper disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
            {status === "sent" ? (
              <p className="text-sm text-accent">
                {emailed
                  ? "Message received. A thank-you email is on its way, and I will respond soon."
                  : "Message received. Thank you."}
              </p>
            ) : null}
            {status === "error" ? <p className="text-sm text-red-400">{error}</p> : null}
          </div>
          <p className="text-xs leading-relaxed text-copy">
            After you send this form, a thank-you email goes to the address you entered. You can also write directly to the published email address.
          </p>
        </form>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Action
            label="Email"
            value={contact.email.value}
            href={contact.email.placeholder ? undefined : `mailto:${contact.email.value}`}
            pending={contact.email.placeholder}
          />
          <Action
            label="LinkedIn"
            value={contact.linkedin.value}
            href={contact.linkedin.placeholder ? undefined : contact.linkedin.value}
            pending={contact.linkedin.placeholder}
          />
          <Action
            label="GitHub"
            value={contact.github.value}
            href={contact.github.placeholder ? undefined : contact.github.value}
            pending={contact.github.placeholder}
          />
          <Action
            label="Resume"
            value={contact.resumeUrl.value}
            href={contact.resumeUrl.placeholder ? undefined : "/#resume"}
            pending={contact.resumeUrl.placeholder}
          />
        </div>
      </div>
    </section>
  )
}
