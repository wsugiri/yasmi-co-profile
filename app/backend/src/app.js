import express from 'express';
import cors from 'cors';
import { attachAdminAuthContext } from './middleware/adminAuth.js';
import apiRoutes from './routes/api.routes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5002' }));
  app.use(express.json());
  app.use(attachAdminAuthContext);

  app.get('/health', (_req, res) => {
    res.json({
      service: 'majalah-model-cms-backend',
      status: 'OK',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', apiRoutes);

  return app;
}

export const app = createApp();
export default app;
