import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { JwtModule } from "@nestjs/jwt"
import { TypeOrmModule } from "@nestjs/typeorm"
import { AppController } from "./app.controller.js"
import { AppService } from "./app.service.js"
import { AuthGuard } from "./auth.guard.js"
import { AdminUser, ArcadeDrawing, ArcadeScore, ContactMessage, SiteDocument, VisitorNote } from "./entities.js"
import { MailService } from "./mail.service.js"

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: [".env", "../.env"] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "mysql" as const,
        host: String(config.get("MYSQL_HOST") ?? "127.0.0.1"),
        port: Number(config.get("MYSQL_PORT") ?? 3306),
        username: String(config.get("MYSQL_USER") ?? "portfolio"),
        password: String(config.get("MYSQL_PASSWORD") ?? "portfolio"),
        database: String(config.get("MYSQL_DATABASE") ?? "portfolio"),
        entities: [AdminUser, SiteDocument, ContactMessage, VisitorNote, ArcadeScore, ArcadeDrawing],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([AdminUser, SiteDocument, ContactMessage, VisitorNote, ArcadeScore, ArcadeDrawing]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: String(config.get("JWT_SECRET") ?? "change-this-local-secret"),
        signOptions: { expiresIn: "12h" },
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService, AuthGuard, MailService],
})
export class AppModule {}
