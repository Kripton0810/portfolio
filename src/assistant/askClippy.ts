import type { SiteContent } from "../content/types"
import { services } from "../sections/Services"

export type ClippyAction =
  | {
      type: "section"
      id: "about" | "services" | "work" | "experience" | "education" | "achievements" | "resume" | "engineering" | "writing" | "contact" | "notes"
    }
  | { type: "case"; slug: string; name: string }
  | { type: "email" }
  | { type: "linkedin" }
  | { type: "github" }

export type ClippyReply = {
  text: string
  action?: ClippyAction
  actionLabel?: string
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").replace(/\s+/g, " ").trim()
}

function includesAny(text: string, phrases: string[]) {
  return phrases.some((phrase) => text.includes(phrase))
}

export function experienceSpan(now = new Date()) {
  const start = new Date(2022, 5, 1)
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  if (now.getDate() < start.getDate()) months -= 1
  months = Math.max(0, months)
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return `${rest} month${rest === 1 ? "" : "s"}`
  if (rest === 0) return `${years} year${years === 1 ? "" : "s"}`
  return `${years} year${years === 1 ? "" : "s"} and ${rest} month${rest === 1 ? "" : "s"}`
}

function skillLine(content: SiteContent) {
  return content.skills
    .map((group) => {
      const professional = group.professional.length ? group.professional.join(", ") : ""
      const exploring = group.exploring.length ? `exploring ${group.exploring.join(", ")}` : ""
      return `${group.title}: ${[professional, exploring].filter(Boolean).join("; ")}`
    })
    .join(". ")
}

function projectList(content: SiteContent) {
  return content.projects.map((project) => project.name).join(", ")
}

function findProject(content: SiteContent, text: string) {
  return content.projects.find((project) => {
    const names = [project.name, project.slug, project.liveUrl?.label ?? ""]
    return names.some((name) => name && text.includes(normalize(name)))
  })
}

export function askClippy(raw: string, content: SiteContent): ClippyReply {
  const text = normalize(raw)
  if (!text) {
    return { text: "Type a question about Subhankar, his work, or say you want to get in touch." }
  }

  const project = findProject(content, text)
  if (project && includesAny(text, ["open", "show", "case", "project", "work", "portfolio", "tell", "about", "what"])) {
    return {
      text: `${project.name} is ${project.category.toLowerCase()}. ${project.summary} I can open the case study for you.`,
      action: { type: "case", slug: project.slug, name: project.name },
      actionLabel: `Open ${project.name}`,
    }
  }
  if (project) {
    return {
      text: `${project.name}: ${project.summary}`,
      action: { type: "case", slug: project.slug, name: project.name },
      actionLabel: `Open ${project.name}`,
    }
  }

  if (includesAny(text, ["leave a note", "leave note", "anonymous note", "guestbook", "write a note"])) {
    return {
      text: `You can leave a short note for ${content.name}. A name is optional, and the note stays private.`,
      action: { type: "section", id: "notes" },
      actionLabel: "Leave a note",
    }
  }

  if (
    includesAny(text, [
      "contact",
      "chat with",
      "talk to",
      "talk with",
      "speak to",
      "speak with",
      "get in touch",
      "reach him",
      "reach subhankar",
      "hire",
      "collaborat",
      "message him",
      "write to",
      "email him",
      "want to chat",
      "i want to chat",
    ])
  ) {
    return {
      text: `It looks like you want to talk with ${content.name}. I can open Contact Me so you can send a note. ${content.contact.availability}`,
      action: { type: "section", id: "contact" },
      actionLabel: "Open Contact Me",
    }
  }

  if (includesAny(text, ["email", "gmail", "mail address"])) {
    if (content.contact.email.placeholder) {
      return {
        text: "A public email is not published yet. You can still send a note from Contact Me.",
        action: { type: "section", id: "contact" },
        actionLabel: "Open Contact Me",
      }
    }
    return {
      text: `You can write to ${content.contact.email.value}. I can also open Contact Me if you want to send a note from this site.`,
      action: { type: "section", id: "contact" },
      actionLabel: "Open Contact Me",
    }
  }

  if (includesAny(text, ["linkedin"])) {
    if (content.contact.linkedin.placeholder) {
      return { text: "A LinkedIn profile is not published on this site yet." }
    }
    return {
      text: `His LinkedIn is ${content.contact.linkedin.value.replace("https://www.", "")}.`,
      action: { type: "linkedin" },
      actionLabel: "Open LinkedIn",
    }
  }

  if (includesAny(text, ["github", "git hub"])) {
    if (content.contact.github.placeholder) {
      return { text: "A GitHub profile is not published on this site yet." }
    }
    return {
      text: `His GitHub is ${content.contact.github.value.replace("https://", "")}.`,
      action: { type: "github" },
      actionLabel: "Open GitHub",
    }
  }

  if (includesAny(text, ["year", "experience", "how long", "since when", "senior"])) {
    const senior = content.experience[0]
    return {
      text: `${content.yearsNote} That is ${experienceSpan()} of practice, from June 2022 to now. ${senior?.summary ?? ""}`.trim(),
      action: { type: "section", id: "experience" },
      actionLabel: "Open Experience",
    }
  }

  if (includesAny(text, ["resume", "cv", "curriculum"])) {
    if (content.contact.resumeUrl.placeholder) {
      return { text: "The resume file is still marked as pending on this site." }
    }
    return {
      text: "I can open his current resume for you.",
      action: { type: "section", id: "resume" },
      actionLabel: "Open Resume",
    }
  }

  if (includesAny(text, ["skill", "stack", "technolog", "laravel", "react", "java", "php", "python"])) {
    return {
      text: `Here is the published skill list. ${skillLine(content)}.`,
      action: { type: "section", id: "about" },
      actionLabel: "Open About Me",
    }
  }

  if (includesAny(text, ["educat", "degree", "college", "university", "b.tech", "btech", "mba", "cgpa"])) {
    const lines = content.education.map((item) => `${item.degree}, ${item.institution}, ${item.year}, ${item.detail}`)
    return {
      text: lines.join(". ") + ".",
      action: { type: "section", id: "education" },
      actionLabel: "Open Education",
    }
  }

  if (includesAny(text, ["achieve", "cgpa", "milestone", "certificate"])) {
    return {
      text: "Published achievements include the B.Tech CGPA 8.8, Executive MBA CGPA 7.2, engineering practice from June 2022, and the live Color Craft and Crestvillas sites.",
      action: { type: "section", id: "achievements" },
      actionLabel: "Open Achievements",
    }
  }

  if (includesAny(text, ["service", "offer", "help with", "what can he"])) {
    const lines = services.map(([, title, copy]) => `${title}: ${copy}`)
    return {
      text: `His independent practice covers: ${lines.join(" ")}`,
      action: { type: "section", id: "services" },
      actionLabel: "Open Services",
    }
  }

  if (includesAny(text, ["project", "portfolio", "work", "case stud", "client"])) {
    return {
      text: `The published projects are ${projectList(content)}. Ask about one by name, or I can open the portfolio.`,
      action: { type: "section", id: "work" },
      actionLabel: "Open Portfolio",
    }
  }

  if (includesAny(text, ["engineer", "diagram", "architect", "system design"])) {
    return {
      text: "The Engineering section has diagrams for API architecture, authentication, database design, caching, events, service boundaries, CI/CD, cloud, observability, and applied AI. They describe his approach, not a specific client system.",
      action: { type: "section", id: "engineering" },
      actionLabel: "Open Engineering",
    }
  }

  if (includesAny(text, ["writ", "article", "blog", "journal"])) {
    return {
      text: "The Writing section is reserved for engineering articles, architecture notes, and AI experiments. Nothing is published there until a real piece exists.",
      action: { type: "section", id: "writing" },
      actionLabel: "Open Writing",
    }
  }

  if (
    includesAny(text, ["who is", "about him", "about subhankar", "introduce", "yourself", "his name"]) ||
    text === "hi" ||
    text === "hello" ||
    text === "hey" ||
    text.startsWith("hi ") ||
    text.startsWith("hello") ||
    text.startsWith("hey ") ||
    text.startsWith("who ")
  ) {
    return {
      text: `${content.supporting} ${content.summary[0]}`,
      action: { type: "section", id: "about" },
      actionLabel: "Open About Me",
    }
  }

  if (includesAny(text, ["career tip", "career tips", "advice", "tip"])) {
    const tips = [
      "Lead with the problem, then the system. A hiring manager remembers a clear decision more than a long stack list.",
      "Keep case studies honest: what you owned, what you shipped, and what you would do next.",
      "Ask for the workflow before the tool. Strong engineering starts with the job the software has to finish.",
    ]
    return { text: tips[Math.floor(Math.random() * tips.length)] }
  }

  if (includesAny(text, ["help", "what can you", "how do i"])) {
    return {
      text: "Ask me about Subhankar, his experience, skills, projects, resume, or education. You can also ask for a career tip. If you want to talk with him, say so and I will open Contact Me.",
    }
  }

  return {
    text: `I can answer from what this site publishes about ${content.name}: experience, skills, projects, resume, and contact. Try "How many years of experience?", "Tell me about Color Craft", or "I want to chat with Subhankar."`,
  }
}

export const clippyPrompts = [
  "How many years of experience?",
  "I want to chat with Subhankar",
  "What projects has he done?",
  "Give me a career tip",
]
