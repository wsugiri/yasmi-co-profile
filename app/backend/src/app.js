import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { attachAdminAuthContext } from './middleware/adminAuth.js';
import apiRoutes from './routes/api.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPA_INDEX_PATH = path.resolve(__dirname, './views/index.html');

export function createApp() {
  const app = express();

  const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5002')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || corsOrigins.includes('*') || corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(attachAdminAuthContext);

  app.get('/health', (_req, res) => {
    res.json({
      service: 'majalah-model-cms-backend',
      status: 'OK',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', apiRoutes);

  // SPA Fallback for AWS Lambda deployment (serves dist/index.html copied into src/views/)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/health')) {
      return next();
    }
    if (fs.existsSync(SPA_INDEX_PATH)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.sendFile(SPA_INDEX_PATH);
    }
    return res.status(404).json({ error: 'NOT_FOUND' });
  });

  return app;
}

export const app = createApp();
export default app;
