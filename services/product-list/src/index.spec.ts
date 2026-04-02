import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockApiEvent } from '@stit/shared';

vi.mock('@aws-sdk/lib-dynamodb', () => ({
  ScanCommand: vi.fn(),
  DynamoDBDocumentClient: {
    from: () => ({ send: vi.fn().mockResolvedValue({ Items: [{ id: '1', name: 'Test' }] }) }),
  },
}));
vi.mock('@aws-sdk/client-dynamodb', () => ({ DynamoDBClient: vi.fn() }));

import { handler } from './index';

describe('product-list handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
  });

  it('returns list of products', async () => {
    const res = await handler(mockApiEvent());
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toBeInstanceOf(Array);
  });

  it('handles OPTIONS', async () => {
    const res = await handler(mockApiEvent({ httpMethod: 'OPTIONS' }));
    expect(res.statusCode).toBe(200);
    expect(res.body).toBe('');
  });
});
