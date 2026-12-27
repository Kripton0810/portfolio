import { Injectable, Logger } from "@nestjs/common"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import nodemailer, { type Transporter } from "nodemailer"

type MailPayload = {
  to: string
  subject: string
  text: string
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  private transporter: Transporter | null = null

  configured() {
    return Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM)
  }

  private smtpPort() {
    return Number(process.env.SMTP_PORT || 587)
  }

  private smtpSecure() {
    return process.env.SMTP_SECURE === "true" || this.smtpPort() === 465
  }

  private smtpPass() {
    return (process.env.SMTP_PASS || "").replace(/\s+/g, "")
  }

  private getTransporter() {
    if (this.transporter) return this.transporter
    const user = process.env.SMTP_USER
    const pass = this.smtpPass()
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: this.smtpPort(),
      secure: this.smtpSecure(),
      auth: user && pass ? { user, pass } : undefined,
    })
    return this.transporter
  }

  async send(payload: MailPayload) {
    const from = process.env.MAIL_FROM || "Subhankar Dutta <subhankar0810@gmail.com>"
    if (this.configured()) {
      try {
        await this.getTransporter().sendMail({ from, to: payload.to, subject: payload.subject, text: payload.text })
        this.logger.log(`SMTP delivered mail to ${payload.to}`)
        return { delivered: true, transport: "smtp" as const }
      } catch (error) {
        this.transporter = null
        this.logger.error(
          `SMTP could not deliver mail to ${payload.to}`,
          error instanceof Error ? error.stack : undefined,
        )
        throw error
      }
    }

    const outbox = join(process.cwd(), "mail-outbox")
    mkdirSync(outbox, { recursive: true })
    const file = join(outbox, `${Date.now()}-${payload.to.replace(/[^a-z0-9@._-]/gi, "_")}.json`)
    writeFileSync(file, JSON.stringify({ from, ...payload, queuedAt: new Date().toISOString() }, null, 2))
    this.logger.log(`SMTP is not configured. Wrote outbound mail to ${file}`)
    return { delivered: false, transport: "outbox" as const }
  }

  thankYouText(name: string) {
    return [
      `Hi ${name},`,
      "",
      "Thank you for connecting. I will respond to you soon.",
      "",
      "Subhankar Dutta",
    ].join("\n")
  }
}
