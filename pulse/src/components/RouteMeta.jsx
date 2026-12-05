import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getFeature } from '../data/features.js'

const siteName = 'PULSE'
const defaultDescription =
  'PULSE is a premium wellness platform for movement, nutrition, hydration, habits, sleep and progress. Move Better. Live Stronger.'

const routes = {
  '/': ['PULSE — Move Better. Live Stronger.', defaultDescription],
  '/about': [
    'About PULSE — Our approach',
    'Why PULSE connects movement, nutrition, hydration, habits, sleep and progress in one calm wellness space.',
  ],
  '/workouts': [
    'Workout Studio — PULSE',
    'Log strength, walks, rides, mobility and more, then see your active minutes and calories add up.',
  ],
  '/nutrition': [
    'Nutrition & Hydration — PULSE',
    'Log meals, calories, macros and water, and keep your daily nutrition goals in view.',
  ],
  '/wellness': [
    'Habits & Sleep — PULSE',
    'Build daily habits, check in with one tap and record sleep hours and quality.',
  ],
  '/login': ['Sign in — PULSE', 'Sign in to your private PULSE dashboard and tracking studio.'],
  '/get-started': [
    'Create your account — PULSE',
    'Create your free PULSE account and start tracking movement, meals, water, habits and sleep.',
  ],
  '/account': ['Your account — PULSE', 'Manage your PULSE profile, focus and password.'],
  '/dashboard': [
    'Your dashboard — PULSE',
    'See your movement, nutrition, hydration, sleep and habit progress at a glance.',
  ],
  '/track': [
    'Tracking studio — PULSE',
    'Log workouts, meals, water, habits, sleep, weight and targets in one place.',
  ],
}

function metaFor(pathname) {
  if (routes[pathname]) return routes[pathname]

  const featureMatch = pathname.match(/^\/features\/([^/]+)\/?$/)
  if (featureMatch) {
    const feature = getFeature(featureMatch[1])
    if (feature) return [`${feature.name} — PULSE`, feature.description]
  }

  return ['Page not found — PULSE', defaultDescription]
}

export default function RouteMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const [title, description] = metaFor(pathname)
    document.title = title

    const tag = document.querySelector('meta[name="description"]')
    if (tag) tag.setAttribute('content', description)

    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', title)

    const ogDescription = document.querySelector('meta[property="og:description"]')
    if (ogDescription) ogDescription.setAttribute('content', description)
  }, [pathname])

  return null
}

export { siteName }
