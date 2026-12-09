import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import env, { CLIENT_DIST, UPLOAD_DIR } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import shopRoutes from './routes/shop.js';
import chatRoutes from './routes/chat.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/admin/catalog.js';
import orderRoutes from './routes/admin/orders.js';
import siteRoutes from './routes/admin/site.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 'loopback');

  // Basic security headers
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });

  app.use(cors({ origin: env.clientUrl }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Uploaded images (products, categories, banners, gallery)
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  // Uploaded files are only ever shown as images: the sandbox stops an uploaded SVG from running scripts.
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      maxAge: '7d',
      fallthrough: false,
      setHeaders: (res) => res.set('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox"),
    }),
  );

  // API
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/shop/chat', chatRoutes);
  app.use('/api/shop', shopRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', requireAuth, catalogRoutes, orderRoutes, siteRoutes);
  app.use('/api', notFoundHandler);

  // In production the built React app is served by this same server.
  if (fs.existsSync(path.join(CLIENT_DIST, 'index.html'))) {
    app.use(express.static(CLIENT_DIST, { index: false }));
    app.get('/{*splat}', (_req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
