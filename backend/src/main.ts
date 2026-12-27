import "reflect-metadata"
import { NestFactory } from "@nestjs/core"
import { NestExpressApplication } from "@nestjs/platform-express"
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { AppModule } from "./app.module.js"

async function bootstrap() {
  mkdirSync("uploads", { recursive: true })
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false })
  app.useBodyParser("json", { limit: "2mb" })
  app.useBodyParser("urlencoded", { limit: "2mb", extended: true })
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:8443"],
    credentials: true,
  })
  app.useStaticAssets(join(process.cwd(), "uploads"), { prefix: "/uploads" })
  await app.listen(Number(process.env.PORT || 3001))
}

bootstrap()
