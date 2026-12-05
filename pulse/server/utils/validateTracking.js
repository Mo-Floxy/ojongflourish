const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function validateText(value, field, { min = 1, max = 255, required = true } = {}) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return required ? `${field} is required.` : null
  if (text.length < min) return `${field} must be at least ${min} characters.`
  if (text.length > max) return `${field} must be ${max} characters or fewer.`
  return null
}

export function validateNumber(value, field, { min = 0, max = 100000 } = {}) {
  const number = Number(value)
  if (!Number.isFinite(number)) return `${field} must be a number.`
  if (number < min) return `${field} must be at least ${min}.`
  if (number > max) return `${field} must be ${max} or less.`
  return null
}

export function validateDate(value, field = 'Date') {
  if (typeof value !== 'string' || !datePattern.test(value)) {
    return `${field} must use YYYY-MM-DD.`
  }
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return `${field} is not a real date.`
  }
  return null
}

export function validateDateTime(value, field = 'Date and time') {
  if (typeof value !== 'string') return `${field} is required.`
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return `${field} is not valid.`
  return null
}

export function validateChoice(value, allowed, field) {
  if (!allowed.includes(value)) return `Choose a valid ${field}.`
  return null
}

export function collectErrors(checks) {
  return checks.filter(Boolean)
}

export function today() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export function localDateTime(value) {
  const date = new Date(value || Date.now())
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 19).replace('T', ' ')
}
