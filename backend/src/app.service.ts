import { BadRequestException, Injectable, Logger, NotFoundException, OnModuleInit, UnauthorizedException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { InjectRepository } from "@nestjs/typeorm"
import * as bcrypt from "bcryptjs"
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { Repository } from "typeorm"
import { AdminUser, ArcadeDrawing, ArcadeScore, ContactMessage, SiteDocument, VisitorNote } from "./entities.js"
import { MailService } from "./mail.service.js"

import { seedContent } from "./seed-content.js"

const CONTACT_TOPICS = ["Product collaboration", "Engineering conversation", "Applied AI", "Other"] as const
const ARCADE_GAMES = ["minesweeper", "solitaire", "pinball"] as const
type ArcadeGame = (typeof ARCADE_GAMES)[number]

@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name)

  constructor(
    @InjectRepository(AdminUser) private readonly users: Repository<AdminUser>,
    @InjectRepository(SiteDocument) private readonly documents: Repository<SiteDocument>,
    @InjectRepository(ContactMessage) private readonly messages: Repository<ContactMessage>,
    @InjectRepository(VisitorNote) private readonly notes: Repository<VisitorNote>,
    @InjectRepository(ArcadeScore) private readonly scores: Repository<ArcadeScore>,
    @InjectRepository(ArcadeDrawing) private readonly drawings: Repository<ArcadeDrawing>,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  async onModuleInit() {
    await this.ensureSeed()
  }

  async ensureSeed() {
    const email = process.env.ADMIN_EMAIL || "admin@local.dev"
    const password = process.env.ADMIN_PASSWORD || "change-this-admin-password"
    const existing = await this.users.findOne({ where: { email } })
    if (!existing) {
      await this.users.save(this.users.create({ email, passwordHash: await bcrypt.hash(password, 10) }))
    }

    const document = await this.documents.findOne({ where: { id: 1 } })
    if (!document) {
      await this.documents.save(
        this.documents.create({
          draft: seedContent as unknown as Record<string, unknown>,
          published: seedContent as unknown as Record<string, unknown>,
        }),
      )
    }
  }

  async login(email: string, password: string) {
    const user = await this.users.findOne({ where: { email } })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid credentials")
    }
    return { accessToken: await this.jwt.signAsync({ sub: user.id, email: user.email }) }
  }

  async saveContact(input: { name?: string; email?: string; topic?: string; message?: string; company?: string }) {
    if (input.company?.trim()) return { ok: true, emailed: false }

    const name = input.name?.trim() ?? ""
    const email = input.email?.trim() ?? ""
    const topic = input.topic?.trim() ?? ""
    const message = input.message?.trim() ?? ""

    if (name.length < 2 || name.length > 80) throw new BadRequestException("Enter your name.")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
      throw new BadRequestException("Enter a valid email address.")
    }
    if (!CONTACT_TOPICS.includes(topic as (typeof CONTACT_TOPICS)[number])) {
      throw new BadRequestException("Choose a conversation type.")
    }
    if (message.length < 10 || message.length > 2000) {
      throw new BadRequestException("Write a message between 10 and 2000 characters.")
    }

    await this.messages.save(this.messages.create({ name, email, topic, message }))

    let emailed = false
    try {
      const thankYou = await this.mail.send({
        to: email,
        subject: "Thank you for connecting",
        text: this.mail.thankYouText(name),
      })
      emailed = thankYou.delivered
      const notifyTo = process.env.MAIL_NOTIFY_TO || process.env.ADMIN_EMAIL
      if (notifyTo) {
        await this.mail.send({
          to: notifyTo,
          subject: `New contact message from ${name}`,
          text: [`Name: ${name}`, `Email: ${email}`, `Topic: ${topic}`, "", message].join("\n"),
        })
      }
    } catch (error) {
      this.logger.error("Contact mail could not be sent", error instanceof Error ? error.stack : undefined)
    }

    return { ok: true, emailed }
  }

  async saveNote(input: { name?: string; note?: string; company?: string }) {
    if (input.company?.trim()) return { ok: true }

    const name = input.name?.trim() || "Anonymous"
    const note = input.note?.trim() ?? ""

    if (name !== "Anonymous" && (name.length < 2 || name.length > 80)) {
      throw new BadRequestException("Use a name between 2 and 80 characters, or leave it blank.")
    }
    if (note.length < 3 || note.length > 1000) {
      throw new BadRequestException("Write a note between 3 and 1000 characters.")
    }

    await this.notes.save(this.notes.create({ name, note }))
    return { ok: true }
  }

  async listContacts() {
    return this.messages.find({ order: { createdAt: "DESC" }, take: 50 })
  }

  async listNotes() {
    return this.notes.find({ order: { createdAt: "DESC" }, take: 50 })
  }

  async saveScore(input: {
    visitorId?: string
    name?: string
    email?: string
    game?: string
    score?: number
    company?: string
  }) {
    if (input.company?.trim()) return { ok: true, id: 0, best: input.score ?? 0 }

    const visitorId = this.requireVisitorId(input.visitorId)
    const name = this.requireArcadeName(input.name)
    const email = this.optionalEmail(input.email)
    const game = input.game?.trim() ?? ""
    const score = Number(input.score)

    if (!ARCADE_GAMES.includes(game as ArcadeGame)) throw new BadRequestException("Choose a game.")
    if (!Number.isInteger(score) || score < 0 || score > 999999) {
      throw new BadRequestException("Enter a valid score.")
    }
    if (game === "minesweeper" && (score < 1 || score > 999)) {
      throw new BadRequestException("Minesweeper scores are finish times in seconds.")
    }

    const saved = await this.scores.save(this.scores.create({ visitorId, name, email, game, score }))
    return { ok: true, id: saved.id, best: await this.bestScore(visitorId, game as ArcadeGame) }
  }

  async saveDrawing(input: { visitorId?: string; name?: string; email?: string; image?: string; company?: string }) {
    if (input.company?.trim()) return { ok: true, id: 0, url: "" }

    const visitorId = this.requireVisitorId(input.visitorId)
    const name = this.requireArcadeName(input.name)
    const email = this.optionalEmail(input.email)
    const image = input.image?.trim() ?? ""
    const match = image.match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/)
    if (!match) throw new BadRequestException("Save a PNG drawing.")

    const buffer = Buffer.from(match[1], "base64")
    if (buffer.length < 32 || buffer.length > 1_500_000) {
      throw new BadRequestException("That drawing is too large to store.")
    }

    mkdirSync("uploads", { recursive: true })
    const filename = `drawing-${Date.now()}-${Math.round(Math.random() * 1e9)}.png`
    writeFileSync(join(process.cwd(), "uploads", filename), buffer)
    const saved = await this.drawings.save(
      this.drawings.create({ visitorId, name, email, url: `/uploads/${filename}` }),
    )
    return { ok: true, id: saved.id, url: saved.url }
  }

  async leaderboard() {
    const rows = await this.scores.find({ order: { createdAt: "DESC" }, take: 400 })
    return {
      minesweeper: this.bestRows(rows, "minesweeper"),
      solitaire: this.bestRows(rows, "solitaire"),
      pinball: this.bestRows(rows, "pinball"),
    }
  }

  async listDrawings() {
    const rows = await this.drawings.find({ order: { createdAt: "DESC" }, take: 16 })
    return rows.map((item) => ({
      id: item.id,
      name: item.name,
      url: item.url,
      createdAt: item.createdAt,
    }))
  }

  async arcadeProfile(visitorId: string) {
    const id = this.requireVisitorId(visitorId)
    const scores = await this.scores.find({ where: { visitorId: id }, order: { createdAt: "DESC" } })
    const drawings = await this.drawings.find({ where: { visitorId: id }, order: { createdAt: "DESC" }, take: 8 })
    const latest = scores[0] ?? drawings[0]
    return {
      visitorId: id,
      name: latest?.name ?? "",
      email: latest?.email ?? "",
      best: {
        minesweeper: this.bestScoreFrom(scores, "minesweeper"),
        solitaire: this.bestScoreFrom(scores, "solitaire"),
        pinball: this.bestScoreFrom(scores, "pinball"),
      },
      drawings: drawings.map((item) => ({
        id: item.id,
        name: item.name,
        url: item.url,
        createdAt: item.createdAt,
      })),
    }
  }

  async adminArcade() {
    const [scores, drawings] = await Promise.all([
      this.scores.find({ order: { createdAt: "DESC" }, take: 100 }),
      this.drawings.find({ order: { createdAt: "DESC" }, take: 100 }),
    ])
    return { scores, drawings }
  }

  async deleteScore(id: number) {
    if (!Number.isInteger(id) || id < 1) throw new BadRequestException("Choose a score to remove.")
    const existing = await this.scores.findOne({ where: { id } })
    if (!existing) throw new NotFoundException("Score not found.")
    await this.scores.delete(id)
    return { ok: true }
  }

  async deleteDrawing(id: number) {
    if (!Number.isInteger(id) || id < 1) throw new BadRequestException("Choose a drawing to remove.")
    const existing = await this.drawings.findOne({ where: { id } })
    if (!existing) throw new NotFoundException("Drawing not found.")
    await this.drawings.delete(id)
    const filename = existing.url.replace(/^\/uploads\//, "")
    if (filename && !filename.includes("..") && !filename.includes("/")) {
      try {
        unlinkSync(join(process.cwd(), "uploads", filename))
      } catch {
        /* file may already be gone */
      }
    }
    return { ok: true }
  }

  async getPublished() {
    const document = await this.requireDocument()
    return document.published
  }

  async getAdminContent() {
    const document = await this.requireDocument()
    return { draft: document.draft, published: document.published }
  }

  async saveDraft(draft: Record<string, unknown>) {
    const document = await this.requireDocument()
    document.draft = draft
    await this.documents.save(document)
    return { ok: true }
  }

  async publish() {
    const document = await this.requireDocument()
    document.published = document.draft
    await this.documents.save(document)
    return { ok: true }
  }

  private requireVisitorId(value?: string) {
    const visitorId = value?.trim() ?? ""
    if (!/^[A-Za-z0-9-]{8,64}$/.test(visitorId)) throw new BadRequestException("Missing visitor id.")
    return visitorId
  }

  private requireArcadeName(value?: string) {
    const name = value?.trim() ?? ""
    if (!name) return "Guest"
    if (name.length < 2 || name.length > 80) {
      throw new BadRequestException("Use a name between 2 and 80 characters, or leave it blank.")
    }
    return name
  }

  private optionalEmail(value?: string) {
    const email = value?.trim() ?? ""
    if (!email) return ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
      throw new BadRequestException("Enter a valid email address, or leave it blank.")
    }
    return email
  }

  private lowerIsBetter(game: ArcadeGame) {
    return game === "minesweeper"
  }

  private bestScoreFrom(rows: ArcadeScore[], game: ArcadeGame) {
    const mine = rows.filter((item) => item.game === game)
    if (!mine.length) return null
    return mine.reduce((best, item) =>
      this.lowerIsBetter(game) ? (item.score < best.score ? item : best) : item.score > best.score ? item : best,
    ).score
  }

  private async bestScore(visitorId: string, game: ArcadeGame) {
    const rows = await this.scores.find({ where: { visitorId, game } })
    return this.bestScoreFrom(rows, game)
  }

  private bestRows(rows: ArcadeScore[], game: ArcadeGame) {
    const best = new Map<string, ArcadeScore>()
    rows
      .filter((item) => item.game === game)
      .forEach((item) => {
        const current = best.get(item.visitorId)
        if (!current) {
          best.set(item.visitorId, item)
          return
        }
        const better = this.lowerIsBetter(game) ? item.score < current.score : item.score > current.score
        if (better) best.set(item.visitorId, item)
      })
    return [...best.values()]
      .sort((a, b) => (this.lowerIsBetter(game) ? a.score - b.score : b.score - a.score))
      .slice(0, 8)
      .map((item) => ({
        id: item.id,
        name: item.name,
        score: item.score,
        createdAt: item.createdAt,
      }))
  }

  private async requireDocument() {
    const document = (await this.documents.find({ order: { id: "ASC" }, take: 1 }))[0]
    if (!document) {
      await this.ensureSeed()
      return (await this.documents.find({ order: { id: "ASC" }, take: 1 }))[0]
    }
    return document
  }
}
