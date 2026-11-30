import jwt from 'jsonwebtoken'

export function optionalAuth(req, _res, next) {
  const token = req.cookies?.pulse_token

  req.user = null

  if (!token || !process.env.JWT_SECRET) {
    return next()
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.sub, email: payload.email }
  } catch {
    req.user = null
  }

  return next()
}
