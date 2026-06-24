import { HttpException } from '@nestjs/common';

export function rethrowAsHttpException(args: {
  error: unknown;
  message: string;
  status: number;
  preserveOriginalStatus: boolean;
}): never {
  if (args.error instanceof HttpException) {
    const newMessage = `${args.message} | ${args.error.message}`;
    const originalStatus = args.error.getStatus();
    const resolvedStatus = args.preserveOriginalStatus
      ? originalStatus
      : args.status || originalStatus;
    throw new HttpException(newMessage, resolvedStatus);
  }

  if (args.error instanceof Error) {
    const newMessage = `${args.message} | ${args.error.message}`;
    const resolvedStatus = args.preserveOriginalStatus
      ? 500
      : args.status || 500;
    throw new HttpException(newMessage, resolvedStatus);
  }

  const resolvedStatus = args.preserveOriginalStatus ? 500 : args.status || 500;
  throw new HttpException(args.message, resolvedStatus);
}
