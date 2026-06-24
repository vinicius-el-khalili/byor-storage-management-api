import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/Login.request.dto';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: { sign: jest.Mock };

  const VALID: LoginRequestDto = { username: 'admin', password: 'secret' };

  const buildService = async (env: Record<string, string | undefined>) => {
    jwtService = { sign: jest.fn().mockReturnValue('signed.jwt.token') };

    const configService = {
      getOrThrow: jest.fn((key: string) => {
        const value = env[key];
        if (value === undefined) {
          throw new Error(`Configuration key "${key}" does not exist`);
        }
        return value;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    return module.get<AuthService>(AuthService);
  };

  beforeEach(async () => {
    service = await buildService({
      AUTH_USERNAME: 'admin',
      AUTH_PASSWORD: 'secret',
    });
  });

  it('returns a signed token for valid credentials', () => {
    const token = service.login(VALID);

    expect(token).toBe('signed.jwt.token');
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: 'admin',
      username: 'admin',
    });
  });

  it('throws UnauthorizedException for a wrong password', () => {
    expect(() =>
      service.login({ username: 'admin', password: 'wrong' }),
    ).toThrow(UnauthorizedException);
    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException for an unknown username', () => {
    expect(() =>
      service.login({ username: 'intruder', password: 'secret' }),
    ).toThrow(UnauthorizedException);
  });

  it('fails to instantiate when credentials are not configured', async () => {
    await expect(buildService({})).rejects.toThrow();
  });
});
