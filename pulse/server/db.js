import { readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { ApiError } from './utils/http.js'
import { databaseNotConfigured } from './utils/messages.js'

let pool = null

function env(name, fallback = '') {
  return process.env[name] ?? fallback
}

export function dbConfig() {
  return {
    host: env('DB_HOST', '127.0.0.1'),
    port: Number(env('DB_PORT', '3306')),
    user: env('DB_USER', 'root'),
    password: env('DB_PASSWORD', ''),
    database: env('DB_NAME', 'pulse_db'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ...(sslOptions() ? { ssl: sslOptions() } : {}),
  }
}

// TiDB Cloud issues server certificates from Let's Encrypt, whose ISRG Root X1
// root already ships in Node's bundled CA store. Verifying against that store is
// therefore enough -- no cert file needs to be vendored into the repo.
//
// Set DB_CA_FILE to point at a PEM bundle to verify against a private CA
// instead, and DB_SSL_REJECT_UNAUTHORIZED=false only as a last-resort escape
// hatch (it disables certificate verification entirely).
function sslOptions() {
  const enabled = env('DB_SSL', 'false').toLowerCase()
  if (enabled !== 'true' && enabled !== '1') return null

  const caFile = env('DB_CA_FILE', '')
  const rejectUnauthorized = env('DB_SSL_REJECT_UNAUTHORIZED', 'true').toLowerCase() !== 'false'

  return {
    ...(caFile ? { ca: readFileSync(caFile, 'utf8') } : {}),
    rejectUnauthorized,
  }
}

export function getPool() {
  if (!pool) {
    if (!process.env.DB_HOST && !process.env.DB_USER && !process.env.DB_PASSWORD) {
      throw new ApiError(503, databaseNotConfigured())
    }
    pool = mysql.createPool(dbConfig())
  }
  return pool
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params)
  return rows
}

export async function healthCheck() {
  await query('SELECT 1 AS ok')
  return true
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    focus: user.focus || null,
    createdAt: user.created_at ? new Date(user.created_at).toISOString() : null,
  }
}
