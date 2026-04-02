import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { success, handleError, options, logger, docClient, AppError } from '@stit/shared';

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === 'OPTIONS') return options();

  try {
    const id = event.pathParameters?.id;
    if (!id) throw new AppError('Missing id', 400);

    logger.info('delete product', { id });

    await docClient.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { id } }));

    return success({ deleted: id });
  } catch (err) {
    return handleError(err);
  }
};
