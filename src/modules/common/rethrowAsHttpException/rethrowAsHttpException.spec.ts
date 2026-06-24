import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { rethrowAsHttpException } from './rethrowAsHttpException';

describe('rethrowAsHttpException', () => {
  it('always throws (never returns)', () => {
    expect(() =>
      rethrowAsHttpException({
        error: new Error('boom'),
        message: 'context',
        status: 500,
        preserveOriginalStatus: false,
      }),
    ).toThrow(HttpException);
  });

  describe('when the error is an HttpException', () => {
    it('concatenates the context with the original message', () => {
      try {
        rethrowAsHttpException({
          error: new NotFoundException('user not found'),
          message: 'Failed to load user',
          status: HttpStatus.BAD_GATEWAY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to load user | user not found',
        );
      }
    });

    it('uses the preferred status when preserveOriginalStatus is false', () => {
      try {
        rethrowAsHttpException({
          error: new NotFoundException('nope'),
          message: 'context',
          status: HttpStatus.BAD_GATEWAY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.BAD_GATEWAY);
      }
    });

    it('keeps the original status when preserveOriginalStatus is true', () => {
      try {
        rethrowAsHttpException({
          error: new NotFoundException('nope'),
          message: 'context',
          status: HttpStatus.BAD_GATEWAY,
          preserveOriginalStatus: true,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });

  describe('when the error is a plain Error', () => {
    it('concatenates the context with the error message', () => {
      try {
        rethrowAsHttpException({
          error: new Error('database is down'),
          message: 'Failed to query',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).message).toBe(
          'Failed to query | database is down',
        );
      }
    });

    it('uses the preferred status when preserveOriginalStatus is false', () => {
      try {
        rethrowAsHttpException({
          error: new Error('x'),
          message: 'context',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });

    it('falls back to 500 when preserveOriginalStatus is true', () => {
      try {
        rethrowAsHttpException({
          error: new Error('x'),
          message: 'context',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: true,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('when the error is not an Error (string, null, object)', () => {
    it('uses only the context message, without concatenation', () => {
      try {
        rethrowAsHttpException({
          error: 'just a string',
          message: 'context',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).message).toBe('context');
      }
    });

    it('uses the preferred status when preserveOriginalStatus is false', () => {
      try {
        rethrowAsHttpException({
          error: null,
          message: 'context',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: false,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });

    it('falls back to 500 when preserveOriginalStatus is true', () => {
      try {
        rethrowAsHttpException({
          error: { some: 'object' },
          message: 'context',
          status: HttpStatus.FAILED_DEPENDENCY,
          preserveOriginalStatus: true,
        });
        fail('should have thrown');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
