import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, '../../.env') });

const str = (key, fallback = '') => process.env[key] ?? fallback;
const num = (key, fallback) => Number.parseInt(process.env[key] ?? String(fallback), 10);
const bool = (key, fallback = false) => {
  const value = process.env[key];
  if (value == null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
};

const nodeEnv = str('NODE_ENV', 'development');
const dbHost = str('DB_HOST', '127.0.0.1');
const isRemoteDb = !['localhost', '127.0.0.1', '::1'].includes(dbHost);
const mailMode = str('MAIL_MODE', nodeEnv === 'production' ? 'smtp' : 'dev');

export const env = {
  nodeEnv,
  port: num('PORT', 4000),
  clientUrl: str('CLIENT_URL', 'http://localhost:5173'),
  db: {
    host: dbHost,
    port: num('DB_PORT', 3306),
    user: str('DB_USER', 'root'),
    password: str('DB_PASSWORD', ''),
    name: str('DB_NAME', 'aethra_db'),
    ssl: bool('DB_SSL', isRemoteDb),
    sslCa: str('DB_SSL_CA', ''),
  },
  jwt: {
    secret: str('JWT_SECRET', ''),
    accessTtl: str('JWT_ACCESS_TTL', '15m'),
    refreshTtl: str('JWT_REFRESH_TTL', '7d'),
  },
  mail: {
    // dev mode returns reset tokens in API responses and must never reach production.
    mode: nodeEnv === 'production' && mailMode === 'dev' ? 'smtp' : mailMode,
    host: str('SMTP_HOST'),
    port: num('SMTP_PORT', 587),
    user: str('SMTP_USER'),
    pass: str('SMTP_PASS'),
    from: str('MAIL_FROM', 'AETHRA <no-reply@aethra.local>'),
  },
  ai: {
    provider: str('AI_PROVIDER', 'openai'),
    apiKey: str('AI_API_KEY'),
    model: str('AI_MODEL', 'gpt-4o-mini'),
    baseUrl: str('AI_BASE_URL'),
    temperature: Number.parseFloat(str('AI_TEMPERATURE', '0.7')),
    maxTokens: num('AI_MAX_TOKENS', 1200),
  },
  image: {
    provider: str('IMAGE_PROVIDER', 'openai'),
    apiKey: str('IMAGE_API_KEY'),
    model: str('IMAGE_MODEL', 'gpt-image-1'),
    baseUrl: str('IMAGE_BASE_URL'),
  },
};

function readSslCa(value) {
  if (!value) return null;
  // Vercel and other hosts cannot mount files, so accept an inline PEM too.
  if (value.includes('BEGIN CERTIFICATE')) return value;
  if (fs.existsSync(value)) return fs.readFileSync(value);
  if (env.nodeEnv === 'production') {
    throw new Error(`DB_SSL_CA was set but the certificate could not be found: ${value}`);
  }
  return null;
}

export function dbSslConfig() {
  if (!env.db.ssl) return undefined;

  const ca = readSslCa(env.db.sslCa);
  if (ca) return { ca, rejectUnauthorized: true };

  // Fail closed in production; providers with private CAs can either supply
  // DB_SSL_CA or explicitly opt out with DB_SSL_REJECT_UNAUTHORIZED=false.
  const rejectUnauthorized = env.nodeEnv === 'production'
    ? bool('DB_SSL_REJECT_UNAUTHORIZED', true)
    : bool('DB_SSL_REJECT_UNAUTHORIZED', false);
  return { rejectUnauthorized };
}

export function assertProductionSecrets() {
  if (env.nodeEnv !== 'production') return;
  if (!env.jwt.secret) throw new Error('JWT_SECRET must be set in production');
  if (env.jwt.secret.length < 32) console.warn('JWT_SECRET is shorter than 32 characters; use a longer random value.');
  if (!env.mail.host) console.warn('SMTP_HOST is not set; password recovery will be unavailable in production.');
}
