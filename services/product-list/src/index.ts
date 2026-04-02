import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import { success, handleError, options, logger, docClient } from '@stit/shared';

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === 'OPTIONS') return options();

  try {
    logger.info('list product', { method: event.httpMethod });

    const { Items = [] } = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));

    return success(Items);
  } catch (err) {
    return handleError(err);
  }
};
