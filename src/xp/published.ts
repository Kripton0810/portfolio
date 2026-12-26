import type { AchievementItem, ArticleItem, Project, SiteContent } from "../content/types"

export const identityLine = "Software Engineer | Full Stack Developer | AI Engineering Enthusiast"

export function publishedAchievements(content: SiteContent): AchievementItem[] {
  const published = content.achievements.filter((item) => !item.year.placeholder && !item.summary.placeholder)
  if (published.length) return published

  const derived: AchievementItem[] = content.education.map((item) => ({
    id: item.id,
    title: `${item.degree} · ${item.detail}`,
    category: "Academic",
    year: { value: item.year, placeholder: false },
    summary: { value: `${item.institution}. ${item.detail}.`, placeholder: false },
    image: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
    document: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
  }))

  derived.push({
    id: "practice-2022",
    title: "Engineering practice from June 2022",
    category: "Milestone",
    year: { value: "2022", placeholder: false },
    summary: { value: content.yearsNote, placeholder: false },
    image: { src: "/images/marks/milestone.svg", alt: "Engineering milestone mark", placeholder: false },
    document: { src: "/images/marks/milestone.svg", alt: "Engineering milestone mark", placeholder: false },
  })

  for (const project of content.projects) {
    if (project.liveUrl && !project.liveUrl.placeholder) {
      derived.push({
        id: `${project.slug}-live`,
        title: `${project.name} public site`,
        category: "Professional",
        year: { value: "Live", placeholder: false },
        summary: { value: `Published at ${project.liveUrl.label}.`, placeholder: false },
        image: project.heroImage,
        document: project.heroImage,
      })
    }
  }

  return derived
}

export function sanitizeContent(content: SiteContent): SiteContent {
  return {
    ...content,
    experience: content.experience.map((item) => ({
      ...item,
      period: /to be confirmed/i.test(item.period) ? "Independent work" : item.period,
      summary: item.summary
        .replace(/\s*Specific client names, dates, and scopes will be published after they are confirmed\.?/i, " Client names and unpublished scopes stay off this site.")
        .replace(/\s*until they are confirmed\.?/i, "."),
    })),
  }
}

export function publishedArticles(content: SiteContent): ArticleItem[] {
  return content.articles.filter((article) => !article.date.placeholder && !article.href.placeholder)
}

export function projectRank(project: Project) {
  if (project.liveUrl && !project.liveUrl.placeholder) return 0
  if (project.status === "production") return 1
  if (project.status === "enterprise") return 2
  return 3
}

export function stackNote(project: Project) {
  const unpublished = /implementation stack is not published/i.test(project.architecture.value)
  return unpublished
    ? "These labels describe the published product surface. The implementation stack is not published here."
    : "Published project capabilities."
}
