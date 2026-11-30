const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const allowedFocus = new Set(['move', 'fuel', 'restore', ''])

export function validateName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  if (name.length < 2) return 'Name must be at least 2 characters.'
  if (name.length > 80) return 'Name must be 80 characters or fewer.'
  return null
}

export function validateEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (!emailPattern.test(email)) return 'Enter a valid email address.'
  if (email.length > 255) return 'Email must be 255 characters or fewer.'
  return null
}

export function validatePassword(value) {
  const password = typeof value === 'string' ? value : ''
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (password.length > 72) return 'Password must be 72 characters or fewer.'
  return null
}

export function validateFocus(value) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || !allowedFocus.has(value)) {
    return 'Choose a valid starting focus.'
  }
  return null
}

export function collectErrors(checks) {
  return checks.filter(Boolean)
}
