import { Router } from 'express'
import { query, publicUser } from '../db.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { collectErrors, validateEmail, validateFocus, validateName } from '../utils/validate.js'

const router = Router()

router.use(requireAuth)

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT id, name, email, focus, created_at FROM users WHERE id = ?',
      [req.user.id],
    )
    if (!rows[0]) throw new ApiError(404, 'Account not found.')
    res.json({ user: publicUser(rows[0]) })
  }),
)

router.put(
  '/me',
  asyncHandler(async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const focus = req.body?.focus ?? null

    const details = collectErrors([
      validateName(name),
      validateEmail(email),
      validateFocus(focus),
    ])
    if (details.length) {
      return res.status(400).json({ error: 'Please check your details.', details })
    }

    await query('UPDATE users SET name = ?, email = ?, focus = ? WHERE id = ?', [
      name,
      email,
      focus || null,
      req.user.id,
    ])
    const rows = await query(
      'SELECT id, name, email, focus, created_at FROM users WHERE id = ?',
      [req.user.id],
    )
    res.json({ user: publicUser(rows[0]) })
  }),
)

export default router
