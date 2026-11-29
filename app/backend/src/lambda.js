import 'dotenv/config';
import serverless from 'serverless-http';
import app from './app.js';

/**
 * AWS Lambda handler (API Gateway REST / HTTP API v2)
 * Handler entry point: src/lambda.handler
 */
export const handler = serverless(app);
