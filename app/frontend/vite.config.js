import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_ASSETS_DIR = path.resolve(__dirname, '../../content/assets');

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};

/**
 * Local Dev Middleware: serves /content/assets/* directly from ../../content/assets
 * without copying them into dist/ during `vite build` (in production, map /content/assets/*
 * directly to S3 via CloudFront or API Gateway).
 */
function contentAssetsDevPlugin() {
  return {
    name: 'serve-content-assets-dev',
    configureServer(server) {
      server.middlewares.use('/content/assets', (req, res, next) => {
        const cleanPath = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\/+/, '');
        const filePath = path.resolve(CONTENT_ASSETS_DIR, cleanPath);

        if (!filePath.startsWith(CONTENT_ASSETS_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          return next();
        }

        const stat = fs.statSync(filePath);
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const range = req.headers.range;

        if (range) {
          const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
          const start = parseInt(startStr, 10);
          const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': contentType,
          });
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }

        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': stat.size,
          'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), contentAssetsDevPlugin()],
  server: {
    port: 5002,
    proxy: {
      '/api': 'http://localhost:4002',
    },
  },
});
