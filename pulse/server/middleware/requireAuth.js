import jwt from 'jsonwebtoken'
import { ApiError } from '../utils/http.js'
import { authNotConfigured } from '../utils/messages.js'

export function requireAuth(req, _res, next) {
  const token = req.cookies?.pulse_token

  if (!token) {
    return next(new ApiError(401, 'Please sign in to continue.'))
  }

  if (!process.env.JWT_SECRET) {
    return next(new ApiError(503, authNotConfigured()))
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    next(new ApiError(401, 'Your session has expired. Please sign in again.'))
  }
}
