import { apiRequest } from './api.js'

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

export function logHydration(details) {
  return apiRequest('/tracking/hydration', { method: 'POST', body: details })
}

export function getHabits() {
  return apiRequest('/tracking/habits')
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

export function logWeight(details) {
  return apiRequest('/tracking/weight', { method: 'POST', body: details })
}

export function getGoals() {
  return apiRequest('/tracking/goals')
}

export function saveGoals(details) {
  return apiRequest('/tracking/goals', { method: 'PUT', body: details })
}
