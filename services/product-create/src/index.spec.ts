import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockApiEvent } from '@stit/shared';

const mockSend = vi.fn().mockResolvedValue({});

vi.mock('@aws-sdk/lib-dynamodb', () => ({
  PutCommand: vi.fn(),
  DynamoDBDocumentClient: { from: () => ({ send: (...args: unknown[]) => mockSend(...args) }) },
}));
vi.mock('@aws-sdk/client-dynamodb', () => ({ DynamoDBClient: vi.fn() }));
vi.mock('uuid', () => ({ v4: () => 'test-uuid' }));

import { handler } from './index';

describe('product-create handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
  });

  it('returns 400 when name is missing', async () => {
    const res = await handler(mockApiEvent({ httpMethod: 'POST', body: '{}' }));
    expect(res.statusCode).toBe(400);
  });

  it('creates product and returns 201', async () => {
    const res = await handler(
      mockApiEvent({
        httpMethod: 'POST',
        body: JSON.stringify({ name: 'Widget' }),
      }),
    );
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.id).toBe('test-uuid');
    expect(body.name).toBe('Widget');
    expect(body).toHaveProperty('createdAt');
  });
});
