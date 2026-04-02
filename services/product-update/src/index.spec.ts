import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockApiEvent } from '@stit/shared';

const mockSend = vi.fn();

vi.mock('@aws-sdk/lib-dynamodb', () => ({
  UpdateCommand: vi.fn(),
  DynamoDBDocumentClient: { from: () => ({ send: (...args: unknown[]) => mockSend(...args) }) },
}));
vi.mock('@aws-sdk/client-dynamodb', () => ({ DynamoDBClient: vi.fn() }));

import { handler } from './index';

describe('product-update handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
    mockSend.mockReset();
  });

  it('returns 400 when id is missing', async () => {
    const res = await handler(mockApiEvent({ httpMethod: 'PUT' }));
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 when name is missing', async () => {
    const res = await handler(
      mockApiEvent({
        httpMethod: 'PUT',
        pathParameters: { id: '1' },
        body: '{}',
      }),
    );
    expect(res.statusCode).toBe(400);
  });

  it('updates product and returns result', async () => {
    mockSend.mockResolvedValue({ Attributes: { id: '1', name: 'Updated' } });
    const res = await handler(
      mockApiEvent({
        httpMethod: 'PUT',
        pathParameters: { id: '1' },
        body: JSON.stringify({ name: 'Updated' }),
      }),
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toHaveProperty('name', 'Updated');
  });
});
