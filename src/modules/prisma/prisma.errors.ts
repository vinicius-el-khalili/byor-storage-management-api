import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

const logger = new Logger('PrismaError');

// https://www.prisma.io/docs/orm/reference/error-reference
enum PrismaErrorCode {
  UniqueConstraint = 'P2002',
  ForeignKeyConstraint = 'P2003',
  ValueTooLong = 'P2000',
  NullConstraint = 'P2011',
  RecordNotFound = 'P2025',
}

const ERROR_MESSAGES: Record<string, string> = {
  [PrismaErrorCode.UniqueConstraint]: 'unique constraint failed',
  [PrismaErrorCode.ForeignKeyConstraint]: 'foreign key constraint failed',
  [PrismaErrorCode.ValueTooLong]: 'value too long',
  [PrismaErrorCode.NullConstraint]: 'required field missing',
  [PrismaErrorCode.RecordNotFound]: 'not found',
};

const FALLBACK_ERROR_MESSAGE = 'database operation failed';

function messageFor(error: unknown, resource: string): string {
  const reason =
    error instanceof PrismaClientKnownRequestError
      ? (ERROR_MESSAGES[error.code] ?? FALLBACK_ERROR_MESSAGE)
      : FALLBACK_ERROR_MESSAGE;
  return `${resource} ${reason}`;
}

export function handlePrismaError(error: unknown, resource = 'record'): never {
  if (error instanceof HttpException) {
    throw error;
  }

  logger.error(error);

  throw new HttpException(
    messageFor(error, resource),
    HttpStatus.FAILED_DEPENDENCY,
  );
}
