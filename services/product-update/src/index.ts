import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { success, handleError, options, logger, docClient, AppError } from '@stit/shared';

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === 'OPTIONS') return options();

  try {
    const id = event.pathParameters?.id;
    if (!id) throw new AppError('Missing id', 400);

    const body = JSON.parse(event.body || '{}');
    if (!body.name) throw new AppError('Missing required field: name', 400);

    logger.info('update product', { id });

    const { Attributes } = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { id },
        UpdateExpression: 'SET #name = :name, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#name': 'name' },
        ExpressionAttributeValues: {
          ':name': body.name,
          ':updatedAt': new Date().toISOString(),
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return success(Attributes);
  } catch (err) {
    return handleError(err);
  }
};
