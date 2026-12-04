export const activityTypes = [
  { value: 'strength', label: 'Strength' },
  { value: 'walk', label: 'Walk' },
  { value: 'ride', label: 'Ride' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'hiit', label: 'HIIT' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'sport', label: 'Sport' },
  { value: 'other', label: 'Other' },
]

export const effortOptions = [
  { value: 'easy', label: 'Easy' },
  { value: 'steady', label: 'Steady' },
  { value: 'strong', label: 'Strong' },
]

export const mealTypes = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

export const habitTones = [
  { value: 'emerald', label: 'Emerald' },
  { value: 'lime', label: 'Lime' },
  { value: 'blue', label: 'Blue' },
  { value: 'violet', label: 'Violet' },
  { value: 'amber', label: 'Amber' },
  { value: 'rose', label: 'Rose' },
]

export const sleepQualities = [
  { value: 'poor', label: 'Poor' },
  { value: 'fair', label: 'Fair' },
  { value: 'good', label: 'Good' },
  { value: 'great', label: 'Great' },
]

function localInputDate(date, withTime = false) {
  const offset = date.getTimezoneOffset() * 60000
  const iso = new Date(date.getTime() - offset).toISOString()
  return withTime ? iso.slice(0, 16) : iso.slice(0, 10)
}

export function nowDateTime() {
  return localInputDate(new Date(), true)
}

export function todayDate() {
  return localInputDate(new Date())
}

export function formatEntryDate(value, withTime = true) {
  if (!value) return '—'
  const date = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  })
}
