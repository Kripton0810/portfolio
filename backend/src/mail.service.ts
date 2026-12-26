import { Injectable, Logger } from "@nestjs/common"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import nodemailer from "nodemailer"

type MailPayload = {
  to: string
  subject: string
  text: string
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)

  configured() {
    return Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM)
  }

  async send(payload: MailPayload) {
    const from = process.env.MAIL_FROM || "Subhankar Dutta <subhankar0810@gmail.com>"
    if (this.configured()) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
      })
      await transporter.sendMail({ from, to: payload.to, subject: payload.subject, text: payload.text })
      return { delivered: true, transport: "smtp" as const }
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
