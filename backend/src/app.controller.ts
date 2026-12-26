import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import { diskStorage } from "multer"
import { extname } from "node:path"
import { AppService } from "./app.service.js"
import { AuthGuard } from "./auth.guard.js"

@Controller("api")
export class AppController {
  constructor(private readonly app: AppService) {}

  @Get("health")
  health() {
    return { ok: true }
  }

  @Get("content")
  content() {
    return this.app.getPublished()
  }

  @Post("contact")
  contact(@Body() body: { name?: string; email?: string; topic?: string; message?: string; company?: string }) {
    return this.app.saveContact(body)
  }

  @Post("notes")
  notes(@Body() body: { name?: string; note?: string; company?: string }) {
    return this.app.saveNote(body)
  }

  @Get("admin/messages")
  @UseGuards(AuthGuard)
  messages() {
    return this.app.listContacts()
  }

  @Get("admin/notes")
  @UseGuards(AuthGuard)
  adminNotes() {
    return this.app.listNotes()
  }

  @Post("auth/login")
  login(@Body() body: { email?: string; password?: string }) {
    return this.app.login(body.email ?? "", body.password ?? "")
  }

  @Get("admin/content")
  @UseGuards(AuthGuard)
  adminContent() {
    return this.app.getAdminContent()
  }

  @Put("admin/content")
  @UseGuards(AuthGuard)
  saveDraft(@Body() body: Record<string, unknown>) {
    return this.app.saveDraft(body)
  }

  @Post("admin/publish")
  @UseGuards(AuthGuard)
  publish() {
    return this.app.publish()
  }

  @Post("admin/upload")
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "uploads",
        filename: (_req, file, callback) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
          callback(null, `${unique}${extname(file.originalname)}`)
        },
      }),
      limits: { fileSize: 8 * 1024 * 1024 },
    }),
  )
  upload(@UploadedFile() file: { filename: string }) {
    return { url: `/uploads/${file.filename}` }
  }
}
