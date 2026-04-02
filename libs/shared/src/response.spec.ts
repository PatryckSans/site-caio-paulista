import { describe, it, expect } from 'vitest';
import { success, error, options } from './response';

describe('response helpers', () => {
  it('success returns 200 with JSON body', () => {
    const res = success({ ok: true });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ ok: true });
    expect(res.headers?.['Access-Control-Allow-Origin']).toBe('*');
  });

  it('success accepts custom status code', () => {
    expect(success({ id: '1' }, 201).statusCode).toBe(201);
  });

  it('error returns error message with status', () => {
    const res = error('Not found', 404);
    expect(res.statusCode).toBe(404);
    expect(JSON.parse(res.body)).toEqual({ error: 'Not found' });
  });

  it('error defaults to 500', () => {
    expect(error('fail').statusCode).toBe(500);
  });

  it('options returns 200 with CORS headers', () => {
    const res = options();
    expect(res.statusCode).toBe(200);
    expect(res.body).toBe('');
    expect(res.headers?.['Access-Control-Allow-Methods']).toContain('GET');
  });
});
