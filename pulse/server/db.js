import mysql from 'mysql2/promise'
import { ApiError } from './utils/http.js'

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
    ...(env('DB_SSL', 'false').toLowerCase() === 'true'
      ? { ssl: { rejectUnauthorized: false } }
      : {}),
  }
}

export function getPool() {
  if (!pool) {
    if (!process.env.DB_HOST && !process.env.DB_USER && !process.env.DB_PASSWORD) {
      throw new ApiError(
        503,
        'The database is not configured yet. Copy .env.example to .env and add your MySQL credentials.',
      )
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
