import {
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { handlePrismaError } from '../prisma.errors';

function knownRequestError(
  code: string,
  meta?: Record<string, unknown>,
): PrismaClientKnownRequestError {
  return new PrismaClientKnownRequestError('raw engine message', {
    code,
    clientVersion: 'test',
    meta,
  });
}

describe('handlePrismaError', () => {
  let errorLogSpy: jest.SpyInstance;

  beforeEach(() => {
    errorLogSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('always throws', () => {
    expect(() => handlePrismaError(new Error('x'))).toThrow(HttpException);
  });

  describe('when the error is already an HttpException', () => {
    it('rethrows the same instance untouched', () => {
      expect.assertions(2);
      const original = new NotFoundException('user not found');

      try {
        handlePrismaError(original, 'user');
      } catch (e) {
        expect(e).toBe(original);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });

    it('does not log when passing an HttpException through', () => {
      expect(() => handlePrismaError(new NotFoundException('x'))).toThrow();
      expect(errorLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('when the error is a known Prisma request error', () => {
    it.each([
      ['P2002', 'unique constraint failed'],
      ['P2003', 'foreign key constraint failed'],
      ['P2000', 'value too long'],
      ['P2011', 'required field missing'],
      ['P2025', 'not found'],
    ])('maps code %s to a safe message', (code, reason) => {
      expect.assertions(3);

      try {
        handlePrismaError(knownRequestError(code), 'example');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(`example ${reason}`);
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });

    it('uses the fallback message for an unmapped code', () => {
      expect.assertions(1);

      try {
        handlePrismaError(knownRequestError('P9999'), 'example');
      } catch (e) {
        expect((e as HttpException).message).toBe(
          'example database operation failed',
        );
      }
    });

    it('never leaks the raw engine message to the client', () => {
      expect.assertions(1);

      try {
        handlePrismaError(knownRequestError('P2002'), 'example');
      } catch (e) {
        expect((e as HttpException).message).not.toContain(
          'raw engine message',
        );
      }
    });

    it('logs the raw error server-side', () => {
      expect(() =>
        handlePrismaError(knownRequestError('P2002'), 'example'),
      ).toThrow();
      expect(errorLogSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('when the error is unknown (not Prisma, not HttpException)', () => {
    it('uses the fallback message and a 424 status', () => {
      expect.assertions(2);

      try {
        handlePrismaError(new Error('connection refused'), 'example');
      } catch (e) {
        expect((e as HttpException).message).toBe(
          'example database operation failed',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });

    it('defaults the resource to "record"', () => {
      expect.assertions(1);

      try {
        handlePrismaError('a plain string');
      } catch (e) {
        expect((e as HttpException).message).toBe(
          'record database operation failed',
        );
      }
    });
  });
});
