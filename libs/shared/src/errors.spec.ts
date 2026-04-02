import { describe, it, expect } from 'vitest';
import { AppError, handleError } from './errors';

describe('error handling', () => {
  it('AppError has message and statusCode', () => {
    const err = new AppError('bad request', 400);
    expect(err.message).toBe('bad request');
    expect(err.statusCode).toBe(400);
  });

  it('handleError returns AppError as response', () => {
    const res = handleError(new AppError('not found', 404));
    expect(res.statusCode).toBe(404);
    expect(JSON.parse(res.body)).toEqual({ error: 'not found' });
  });

  it('handleError returns 500 for unknown errors', () => {
    const res = handleError(new Error('unexpected'));
    expect(res.statusCode).toBe(500);
  });
});
