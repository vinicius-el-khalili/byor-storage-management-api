import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/Login.request.dto';
import { AuthResponseDto } from '../dtos/Auth.response.dto';
import { Public } from '../decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginRequestDto): AuthResponseDto {
    const accessToken = this.service.login(dto);
    return new AuthResponseDto(accessToken);
  }
}
