import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));

export const SERVER_ROOT = path.resolve(here, '..', '..');
export const UPLOAD_DIR = path.join(SERVER_ROOT, 'uploads');
export const LOG_DIR = path.join(SERVER_ROOT, 'logs');
export const CLIENT_DIST = path.resolve(SERVER_ROOT, '..', 'client', 'dist');
export const CLIENT_PUBLIC = path.resolve(SERVER_ROOT, '..', 'client', 'public');

dotenv.config({ path: path.join(SERVER_ROOT, '.env'), quiet: true });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bn_traders',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mail: {
    host: process.env.MAIL_HOST || '',
    port: Number(process.env.MAIL_PORT) || 587,
    secure: process.env.MAIL_SECURE === 'true',
    user: process.env.MAIL_USER || '',
    pass: process.env.MAIL_PASS || '',
    from: process.env.MAIL_FROM || 'BN Traders <no-reply@bntraders.com>',
  },
  openai: {
    apiKey: (process.env.OPENAI_API_KEY || '').trim(),
    model: (process.env.OPENAI_MODEL || '').trim() || 'gpt-4.1-mini',
    baseUrl: (process.env.OPENAI_BASE_URL || '').trim(),
  },
};

if (!process.env.JWT_SECRET) {
  if (env.nodeEnv === 'production') {
    throw new Error('JWT_SECRET is not set. Add a long random value to server/.env before running in production.');
  }
  console.warn('Warning: JWT_SECRET is not set in server/.env, using an insecure development secret.');
}

export default env;
