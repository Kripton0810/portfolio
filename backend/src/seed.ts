import "reflect-metadata"
import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module.js"
import { AppService } from "./app.service.js"

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule)
  await app.get(AppService).ensureSeed()
  await app.close()
}

seed()
