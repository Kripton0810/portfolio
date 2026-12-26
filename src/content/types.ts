export type PlaceholderValue = {
  value: string
  placeholder: boolean
}

export type MediaAsset = {
  src: string
  alt: string
  placeholder: boolean
  caption?: string
}

export type SkillGroup = {
  id: string
  title: string
  professional: string[]
  exploring: string[]
}

export type ProjectLink = {
  label: string
  href: string
  placeholder: boolean
}

export type Project = {
  slug: string
  index: string
  name: string
  category: string
  status: "production" | "enterprise" | "experiment"
  statusLabel: string
  role: PlaceholderValue
  stack: string[]
  summary: string
  businessProblem: PlaceholderValue
  technicalChallenge: PlaceholderValue
  architecture: PlaceholderValue
  implementation: PlaceholderValue
  decisions: PlaceholderValue
  results: PlaceholderValue
  lessons: PlaceholderValue
  liveUrl: ProjectLink | null
  githubUrl: ProjectLink | null
  heroImage: MediaAsset
  screenshots: MediaAsset[]
}

export type ExperienceItem = {
  id: string
  period: string
  title: string
  summary: string
  points: string[]
}

export type EducationItem = {
  id: string
  degree: string
  institution: string
  year: string
  detail: string
  highlights: string[]
  logo: MediaAsset
  certificate: MediaAsset
}

export type AchievementItem = {
  id: string
  title: string
  category: string
  year: PlaceholderValue
  summary: PlaceholderValue
  image: MediaAsset
  document: MediaAsset
}

export type ArticleItem = {
  id: string
  title: string
  category: string
  date: PlaceholderValue
  readingTime: string
  excerpt: string
  href: PlaceholderValue
  thumbnail: MediaAsset
}

export type ContactState = {
  email: PlaceholderValue
  linkedin: PlaceholderValue
  github: PlaceholderValue
  resumeUrl: PlaceholderValue
  availability: string
}

export type SiteContent = {
  name: string
  roleLine: string
  headline: string[]
  supporting: string
  summary: string[]
  locationNote: string
  yearsNote: string
  contact: ContactState
  projects: Project[]
  experience: ExperienceItem[]
  education: EducationItem[]
  achievements: AchievementItem[]
  articles: ArticleItem[]
  skills: SkillGroup[]
}
