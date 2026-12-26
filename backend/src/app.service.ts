import { BadRequestException, Injectable, Logger, OnModuleInit, UnauthorizedException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { InjectRepository } from "@nestjs/typeorm"
import * as bcrypt from "bcryptjs"
import { Repository } from "typeorm"
import { AdminUser, ContactMessage, SiteDocument, VisitorNote } from "./entities.js"
import { MailService } from "./mail.service.js"

import { seedContent } from "./seed-content.js"

const CONTACT_TOPICS = ["Product collaboration", "Engineering conversation", "Applied AI", "Other"] as const

@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name)

  constructor(
    @InjectRepository(AdminUser) private readonly users: Repository<AdminUser>,
    @InjectRepository(SiteDocument) private readonly documents: Repository<SiteDocument>,
    @InjectRepository(ContactMessage) private readonly messages: Repository<ContactMessage>,
    @InjectRepository(VisitorNote) private readonly notes: Repository<VisitorNote>,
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
      emailed = thankYou.delivered || thankYou.transport === "outbox"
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

  private async requireDocument() {
    const document = (await this.documents.find({ order: { id: "ASC" }, take: 1 }))[0]
    if (!document) {
      await this.ensureSeed()
      return (await this.documents.find({ order: { id: "ASC" }, take: 1 }))[0]
    }
    return document
  }
}
