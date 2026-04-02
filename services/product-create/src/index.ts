import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuid } from 'uuid';
import { success, handleError, options, logger, docClient, AppError } from '@stit/shared';

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === 'OPTIONS') return options();

  try {
    const body = JSON.parse(event.body || '{}');
    if (!body.name) throw new AppError('Missing required field: name', 400);

    const item = {
      id: uuid(),
      ...body,
      createdAt: new Date().toISOString(),
    };

    logger.info('create product', { id: item.id });

    await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));

    return success(item, 201);
  } catch (err) {
    return handleError(err);
  }
};
