import serverless from 'serverless-http';
import { createApp } from '../../server/app.js';

// Use the existing Express routes at the public /api/* path.
export const handler = serverless(createApp({ initializeDatabase: true }));
