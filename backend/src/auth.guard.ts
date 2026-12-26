import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<{ headers: { authorization?: string } }>()
    const header = request.headers.authorization
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Missing token")
    try {
      this.jwt.verify(header.slice(7))
      return true
    } catch {
      throw new UnauthorizedException("Invalid token")
    }
  }
}
