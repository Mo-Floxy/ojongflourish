import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profile.js'
import trackingRoutes from './routes/tracking.js'
import { healthCheck } from './db.js'
import { ApiError, asyncHandler } from './utils/http.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(here, '..', 'dist')
const indexFile = path.join(distDir, 'index.html')
dotenv.config({ path: path.join(here, '..', '.env') })
dotenv.config()

const app = express()
app.set('trust proxy', 1)

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
)
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json({ limit: '32kb' }))
app.use(cookieParser())

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', apiLimiter)

app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    await healthCheck()
    res.json({ status: 'ok', database: 'connected' })
  }),
)

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/tracking', trackingRoutes)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' })
})

if (fs.existsSync(indexFile)) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    return res.sendFile(indexFile, (err) => (err ? next(err) : undefined))
  })
}

app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err)

  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details })
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message || 'Invalid request.' })
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'An account with that email already exists.' })
  }

  if (
    ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ENOTFOUND'].includes(err.code)
  ) {
    return res.status(503).json({
      error: 'Could not connect to MySQL. Check the database settings in your .env file.',
    })
  }

  console.error(err)
  return res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

export default app
