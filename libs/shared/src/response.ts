import type { APIGatewayProxyResult } from 'aws-lambda';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

export function success(body: unknown, statusCode = 200): APIGatewayProxyResult {
  return { statusCode, headers: corsHeaders, body: JSON.stringify(body) };
}

export function error(message: string, statusCode = 500): APIGatewayProxyResult {
  return { statusCode, headers: corsHeaders, body: JSON.stringify({ error: message }) };
}

export function options(): APIGatewayProxyResult {
  return { statusCode: 200, headers: corsHeaders, body: '' };
}
