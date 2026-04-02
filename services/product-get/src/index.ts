import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { GetCommand } from '@aws-sdk/lib-dynamodb';
import { success, handleError, options, logger, docClient, AppError } from '@stit/shared';

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === 'OPTIONS') return options();

  try {
    const id = event.pathParameters?.id;
    if (!id) throw new AppError('Missing id', 400);

    logger.info('get product', { id });

    const { Item } = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: { id } }));

    if (!Item) throw new AppError('Product not found', 404);

    return success(Item);
  } catch (err) {
    return handleError(err);
  }
};
