import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { query, publicUser } from '../db.js'
import { optionalAuth } from '../middleware/optionalAuth.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import {
  collectErrors,
  validateEmail,
  validateFocus,
  validateName,
  validatePassword,
} from '../utils/validate.js'
import { authNotConfigured } from '../utils/messages.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a few minutes.' },
})

const COOKIE_NAME = 'pulse_token'
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

function signToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(503, authNotConfigured())
  }
  return jwt.sign(
    { email: user.email },
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  )
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: SEVEN_DAYS_MS,
    path: '/',
  })
}

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const focus = req.body?.focus || null

    const details = collectErrors([
      validateName(name),
      validateEmail(email),
      validatePassword(password),
      validateFocus(focus),
    ])

    if (details.length) {
      return res.status(400).json({ error: 'Please check your details.', details })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const result = await query(
      'INSERT INTO users (name, email, password_hash, focus) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, focus],
    )
    const rows = await query(
      'SELECT id, name, email, focus, created_at FROM users WHERE id = ?',
      [result.insertId],
    )
    const user = rows[0]
    setAuthCookie(res, signToken(user))

    return res.status(201).json({ user: publicUser(user) })
  }),
)

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !password) {
      return res.status(400).json({ error: 'Enter your email and password.' })
    }

    const rows = await query(
      'SELECT id, name, email, password_hash, focus, created_at FROM users WHERE email = ?',
      [email],
    )
    const user = rows[0]
    const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false

    if (!user || !passwordMatches) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }

    setAuthCookie(res, signToken(user))
    return res.json({ user: publicUser(user) })
  }),
)

router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' })
  res.json({ ok: true })
})

router.get(
  '/me',
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!req.user) return res.json({ user: null })

    const rows = await query(
      'SELECT id, name, email, focus, created_at FROM users WHERE id = ?',
      [req.user.id],
    )
    if (!rows[0]) return res.json({ user: null })
    return res.json({ user: publicUser(rows[0]) })
  }),
)

router.post(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const currentPassword = req.body?.currentPassword || ''
    const newPassword = req.body?.newPassword || ''
    const details = [validatePassword(newPassword)].filter(Boolean)

    if (details.length) {
      return res.status(400).json({ error: 'Choose a stronger password.', details })
    }

    const rows = await query('SELECT password_hash FROM users WHERE id = ?', [req.user.id])
    const user = rows[0]

    if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
      return res.status(401).json({ error: 'Your current password is incorrect.' })
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, req.user.id])
    return res.json({ ok: true })
  }),
)

export default router
