import { JwtService } from '@nestjs/jwt';

export class JwtUtils {
  static async signToken(jwtService: JwtService, userId: string, email: string) {
    const payload = { sub: userId, email };
    const token = await jwtService.sign(payload, {
      expiresIn: '24h',
      secret: process.env.JWT_SECRET,
    });
    return { access_token: token };
  }
}
