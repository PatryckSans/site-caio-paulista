import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockApiEvent } from '@stit/shared';

const mockSend = vi.fn();

vi.mock('@aws-sdk/lib-dynamodb', () => ({
  GetCommand: vi.fn(),
  DynamoDBDocumentClient: { from: () => ({ send: (...args: unknown[]) => mockSend(...args) }) },
}));
vi.mock('@aws-sdk/client-dynamodb', () => ({ DynamoDBClient: vi.fn() }));

import { handler } from './index';

describe('product-get handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
    mockSend.mockReset();
  });

  it('returns 400 when id is missing', async () => {
    const res = await handler(mockApiEvent());
    expect(res.statusCode).toBe(400);
  });

  it('returns 404 when product not found', async () => {
    mockSend.mockResolvedValue({ Item: undefined });
    const res = await handler(mockApiEvent({ pathParameters: { id: '999' } }));
    expect(res.statusCode).toBe(404);
  });

  it('returns product when found', async () => {
    mockSend.mockResolvedValue({ Item: { id: '1', name: 'Test' } });
    const res = await handler(mockApiEvent({ pathParameters: { id: '1' } }));
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toHaveProperty('name', 'Test');
  });
});
