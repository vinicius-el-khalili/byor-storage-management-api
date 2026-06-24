import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginRequestDto } from '../dtos/Login.request.dto';
import { JwtPayload } from '../strategies/jwt.strategy';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly username: string;
  private readonly password: string;

  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.username = configService.getOrThrow<string>('AUTH_USERNAME');
    this.password = configService.getOrThrow<string>('AUTH_PASSWORD');
  }

  login(dto: LoginRequestDto): string {
    const { username, password } = this;

    const valid = dto.username === username && dto.password === password;
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = { sub: username, username };
    this.logger.log(`User ${username} authenticated`);
    return this.jwtService.sign(payload);
  }
}
