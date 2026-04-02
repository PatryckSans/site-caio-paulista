import { error as errorResponse } from './response';
import { logger } from './logger';
import type { APIGatewayProxyResult } from 'aws-lambda';

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleError(err: unknown): APIGatewayProxyResult {
  if (err instanceof AppError) {
    logger.warn('Application error', { error: err.message, statusCode: err.statusCode });
    return errorResponse(err.message, err.statusCode);
  }
  logger.error('Unhandled error', err as Error);
  return errorResponse('Internal server error', 500);
}
