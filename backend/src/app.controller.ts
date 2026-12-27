import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import type { Request, Response } from "express"
import { diskStorage } from "multer"
import { extname } from "node:path"
import { AppService } from "./app.service.js"
import { AuthGuard } from "./auth.guard.js"
import { BrowseError, browseErrorPage, browsePage } from "./browse.js"

@Controller("api")
export class AppController {
  constructor(private readonly app: AppService) {}

  @Get("health")
  health() {
    return { ok: true }
  }

  @Get("browse")
  browseGet(@Query("url") url: string, @Req() req: Request, @Res() res: Response) {
    return this.sendBrowse(url, req, res)
  }

  @Post("browse")
  browsePost(@Query("url") url: string, @Req() req: Request, @Res() res: Response) {
    return this.sendBrowse(url, req, res)
  }

  private async sendBrowse(url: string, req: Request, res: Response) {
    const browseBase = `${req.protocol}://${req.get("host")}/api/browse`
    try {
      const result = await browsePage({
        url: url ?? "",
        method: req.method,
        contentType: typeof req.headers["content-type"] === "string" ? req.headers["content-type"] : undefined,
        body: requestBody(req),
        browseBase,
      })
      res.status(200)
      res.setHeader("Content-Type", result.contentType)
      res.setHeader("Cache-Control", "no-store")
      res.setHeader("X-Content-Type-Options", "nosniff")
      res.setHeader("Content-Security-Policy", "frame-ancestors *")
      res.removeHeader("X-Frame-Options")
      res.send(result.body)
    } catch (error) {
      const status = error instanceof BrowseError ? error.status : 502
      const message = error instanceof BrowseError ? error.message : "The page could not be opened."
      res.status(status)
      res.setHeader("Content-Type", "text/html; charset=utf-8")
      res.setHeader("Content-Security-Policy", "frame-ancestors *")
      res.send(browseErrorPage(message))
    }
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

  @Post("arcade/scores")
  saveScore(
    @Body()
    body: { visitorId?: string; name?: string; email?: string; game?: string; score?: number; company?: string },
  ) {
    return this.app.saveScore(body)
  }

  @Get("arcade/leaderboard")
  leaderboard() {
    return this.app.leaderboard()
  }

  @Get("arcade/drawings")
  drawings() {
    return this.app.listDrawings()
  }

  @Get("arcade/profile/:visitorId")
  profile(@Param("visitorId") visitorId: string) {
    return this.app.arcadeProfile(visitorId)
  }

  @Post("arcade/drawings")
  saveDrawing(
    @Body() body: { visitorId?: string; name?: string; email?: string; image?: string; company?: string },
  ) {
    return this.app.saveDrawing(body)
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

  @Get("admin/arcade")
  @UseGuards(AuthGuard)
  adminArcade() {
    return this.app.adminArcade()
  }

  @Delete("admin/arcade/scores/:id")
  @UseGuards(AuthGuard)
  deleteScore(@Param("id") id: string) {
    return this.app.deleteScore(Number(id))
  }

  @Delete("admin/arcade/drawings/:id")
  @UseGuards(AuthGuard)
  deleteDrawing(@Param("id") id: string) {
    return this.app.deleteDrawing(Number(id))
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

function requestBody(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return undefined
  const type = typeof req.headers["content-type"] === "string" ? req.headers["content-type"] : ""
  if (type.includes("application/json")) return JSON.stringify(req.body ?? {})
  if (type.includes("application/x-www-form-urlencoded") && req.body && typeof req.body === "object") {
    return new URLSearchParams(req.body as Record<string, string>).toString()
  }
  if (typeof req.body === "string") return req.body
  return undefined
}
