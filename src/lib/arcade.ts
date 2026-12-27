import { apiEnabled, apiFetch, assetUrl } from "./api"

export type ArcadeGame = "minesweeper" | "solitaire" | "pinball"

export type ArcadeVisitor = {
  visitorId: string
  name: string
  email: string
}

export type LeaderboardRow = {
  id: number
  name: string
  score: number
  createdAt: string
}

export type DrawingRow = {
  id: number
  name: string
  url: string
  createdAt: string
}

export type ArcadeProfile = {
  visitorId: string
  name: string
  email: string
  best: Record<ArcadeGame, number | null>
  drawings: DrawingRow[]
}

const VISITOR_KEY = "sd-arcade-visitor"

export function readVisitor(): ArcadeVisitor {
  try {
    const raw = localStorage.getItem(VISITOR_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ArcadeVisitor
      if (parsed.visitorId) return { visitorId: parsed.visitorId, name: parsed.name ?? "", email: parsed.email ?? "" }
    }
  } catch {
    /* ignore */
  }
  const visitor = { visitorId: crypto.randomUUID(), name: "", email: "" }
  localStorage.setItem(VISITOR_KEY, JSON.stringify(visitor))
  return visitor
}

export function writeVisitor(next: ArcadeVisitor) {
  localStorage.setItem(VISITOR_KEY, JSON.stringify(next))
}

export function formatScore(game: ArcadeGame, score: number | null) {
  if (score == null) return "—"
  if (game === "minesweeper") return `${score}s`
  return String(score)
}

export async function fetchLeaderboard() {
  if (!apiEnabled()) return { minesweeper: [], solitaire: [], pinball: [] } as Record<ArcadeGame, LeaderboardRow[]>
  return apiFetch<Record<ArcadeGame, LeaderboardRow[]>>("/api/arcade/leaderboard")
}

export async function fetchDrawings() {
  if (!apiEnabled()) return [] as DrawingRow[]
  const rows = await apiFetch<DrawingRow[]>("/api/arcade/drawings")
  return rows.map((item) => ({ ...item, url: assetUrl(item.url) }))
}

export async function fetchProfile(visitorId: string) {
  if (!apiEnabled()) {
    return { visitorId, name: "", email: "", best: { minesweeper: null, solitaire: null, pinball: null }, drawings: [] }
  }
  const profile = await apiFetch<ArcadeProfile>(`/api/arcade/profile/${visitorId}`)
  return { ...profile, drawings: profile.drawings.map((item) => ({ ...item, url: assetUrl(item.url) })) }
}

export async function saveScore(input: { name: string; email: string; game: ArcadeGame; score: number }) {
  const visitor = readVisitor()
  const result = await apiFetch<{ ok: boolean; best: number }>("/api/arcade/scores", {
    method: "POST",
    body: JSON.stringify({
      visitorId: visitor.visitorId,
      name: input.name,
      email: input.email,
      game: input.game,
      score: input.score,
      company: "",
    }),
  })
  writeVisitor({ visitorId: visitor.visitorId, name: input.name, email: input.email })
  return result
}

export async function saveDrawing(input: { name: string; email: string; image: string }) {
  const visitor = readVisitor()
  const result = await apiFetch<{ ok: boolean; url: string }>("/api/arcade/drawings", {
    method: "POST",
    body: JSON.stringify({
      visitorId: visitor.visitorId,
      name: input.name,
      email: input.email,
      image: input.image,
      company: "",
    }),
  })
  writeVisitor({ visitorId: visitor.visitorId, name: input.name, email: input.email })
  return { ...result, url: assetUrl(result.url) }
}
