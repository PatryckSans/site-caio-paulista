import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockApiEvent } from '@stit/shared';

const mockSend = vi.fn().mockResolvedValue({});

vi.mock('@aws-sdk/lib-dynamodb', () => ({
  DeleteCommand: vi.fn(),
  DynamoDBDocumentClient: { from: () => ({ send: (...args: unknown[]) => mockSend(...args) }) },
}));
vi.mock('@aws-sdk/client-dynamodb', () => ({ DynamoDBClient: vi.fn() }));

import { handler } from './index';

describe('product-delete handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
  });

  it('returns 400 when id is missing', async () => {
    const res = await handler(mockApiEvent({ httpMethod: 'DELETE' }));
    expect(res.statusCode).toBe(400);
  });

  it('deletes product and returns confirmation', async () => {
    const res = await handler(
      mockApiEvent({
        httpMethod: 'DELETE',
        pathParameters: { id: '1' },
      }),
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ deleted: '1' });
  });
});
