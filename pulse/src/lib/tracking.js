import { apiRequest } from './api.js'

const resources = {
  workout: 'workouts',
  meal: 'meals',
  hydration: 'hydration',
  habit: 'habits',
  sleep: 'sleep',
  weight: 'weight',
}

export function getTrackingSummary(period = 'week') {
  return apiRequest(`/tracking/summary?period=${period}`)
}

export function logWorkout(details) {
  return apiRequest('/tracking/workouts', { method: 'POST', body: details })
}

export function getWorkouts() {
  return apiRequest('/tracking/workouts')
}

export function logMeal(details) {
  return apiRequest('/tracking/meals', { method: 'POST', body: details })
}

export function getMeals() {
  return apiRequest('/tracking/meals')
}

export function logHydration(details) {
  return apiRequest('/tracking/hydration', { method: 'POST', body: details })
}

export function getHydration() {
  return apiRequest('/tracking/hydration')
}

export function getHabits() {
  return apiRequest('/tracking/habits')
}

export function getHabitCheckins() {
  return apiRequest('/tracking/habits/checkins')
}

export function createHabit(details) {
  return apiRequest('/tracking/habits', { method: 'POST', body: details })
}

export function toggleHabitCheckin(id, date, checked) {
  return apiRequest(`/tracking/habits/${id}/checkin${checked ? '' : `?date=${date}`}`, {
    method: checked ? 'POST' : 'DELETE',
    ...(checked ? { body: { date } } : {}),
  })
}

export function logSleep(details) {
  return apiRequest('/tracking/sleep', { method: 'POST', body: details })
}

export function getSleep() {
  return apiRequest('/tracking/sleep')
}

export function logWeight(details) {
  return apiRequest('/tracking/weight', { method: 'POST', body: details })
}

export function getWeight() {
  return apiRequest('/tracking/weight')
}

export function deleteEntry(kind, id) {
  const resource = resources[kind]
  if (!resource) throw new Error('Unknown entry type.')
  return apiRequest(`/tracking/${resource}/${id}`, { method: 'DELETE' })
}

export function getGoals() {
  return apiRequest('/tracking/goals')
}

export function saveGoals(details) {
  return apiRequest('/tracking/goals', { method: 'PUT', body: details })
}
