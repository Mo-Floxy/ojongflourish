import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Droplets,
  Dumbbell,
  Info,
  LoaderCircle,
  MoonStar,
  Repeat2,
  Scale,
  Target,
  Utensils,
} from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import EntryList from '../components/tracker/EntryList.jsx'
import HabitForm from '../components/tracker/forms/HabitForm.jsx'
import GoalsForm from '../components/tracker/forms/GoalsForm.jsx'
import HydrationForm from '../components/tracker/forms/HydrationForm.jsx'
import MealForm from '../components/tracker/forms/MealForm.jsx'
import SleepForm from '../components/tracker/forms/SleepForm.jsx'
import WeightForm from '../components/tracker/forms/WeightForm.jsx'
import WorkoutForm from '../components/tracker/forms/WorkoutForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatEntryDate } from '../data/trackerOptions.js'
import {
  deleteEntry,
  getGoals,
  getHabitCheckins,
  getHabits,
  getHydration,
  getMeals,
  getSleep,
  getWeight,
  getWorkouts,
} from '../lib/tracking.js'

const tabs = [
  {
    id: 'workout',
    label: 'Workout',
    icon: Dumbbell,
    title: 'Log a workout',
    caption: 'Strength, walks, rides and mobility all count toward your movement goal.',
  },
  {
    id: 'meal',
    label: 'Meals',
    icon: Utensils,
    title: 'Log a meal',
    caption: 'Add meals and macros to keep your nutrition total honest.',
  },
  {
    id: 'hydration',
    label: 'Water',
    icon: Droplets,
    title: 'Log hydration',
    caption: 'Tap a glass size or enter any amount to top up your daily water.',
  },
  {
    id: 'habit',
    label: 'Habits',
    icon: Repeat2,
    title: 'Build a habit',
    caption: 'Add the routines that matter and check in once a day.',
  },
  {
    id: 'sleep',
    label: 'Sleep',
    icon: MoonStar,
    title: 'Log sleep',
    caption: 'Track hours and quality so your recovery average stays accurate.',
  },
  {
    id: 'weight',
    label: 'Weight',
    icon: Scale,
    title: 'Log weight',
    caption: 'Optional check-ins for your own trend line. Nothing is shared.',
  },
  {
    id: 'goals',
    label: 'Targets',
    icon: Target,
    title: 'Set your targets',
    caption: 'Choose the daily numbers your dashboard measures progress against.',
  },
]

const loaders = {
  workout: async () => ({ workout: (await getWorkouts()).workouts }),
  meal: async () => ({ meal: (await getMeals()).meals }),
  hydration: async () => ({ hydration: (await getHydration()).entries }),
  habit: async () => {
    const [habitData, checkinData] = await Promise.all([getHabits(), getHabitCheckins()])
    return { habits: habitData.habits, checkins: checkinData.checkins }
  },
  sleep: async () => ({ sleep: (await getSleep()).entries }),
  weight: async () => ({ weight: (await getWeight()).entries }),
  goals: async () => ({ goals: (await getGoals()).goals }),
}

const initialState = {
  workout: [],
  meal: [],
  hydration: [],
  sleep: [],
  weight: [],
  habits: [],
  checkins: [],
  goals: null,
}

function WorkoutRow({ entry }) {
  return (
    <>
      <div className="tracker-entry__title">
        <strong>{entry.title}</strong>
        <span>{entry.activity_type} · {entry.effort}</span>
      </div>
      <div className="tracker-entry__meta">
        <span>{formatEntryDate(entry.performed_at)}</span>
        <span>{entry.duration_min} min</span>
        <span>{entry.calories} kcal</span>
      </div>
    </>
  )
}

function MealRow({ entry }) {
  return (
    <>
      <div className="tracker-entry__title">
        <strong>{entry.foods}</strong>
        <span>{entry.meal_type}</span>
      </div>
      <div className="tracker-entry__meta">
        <span>{formatEntryDate(entry.logged_at)}</span>
        <span>{entry.calories} kcal</span>
        <span>{Number(entry.protein_g)}p · {Number(entry.carbs_g)}c · {Number(entry.fat_g)}f</span>
      </div>
    </>
  )
}

function HydrationRow({ entry }) {
  return (
    <>
      <div className="tracker-entry__title">
        <strong>{entry.amount_ml} ml</strong>
        <span>Water</span>
      </div>
      <div className="tracker-entry__meta">
        <span>{formatEntryDate(entry.logged_at)}</span>
      </div>
    </>
  )
}

function SleepRow({ entry }) {
  return (
    <>
      <div className="tracker-entry__title">
        <strong>{Number(entry.hours)} hrs</strong>
        <span>{entry.quality} quality</span>
      </div>
      <div className="tracker-entry__meta">
        <span>{formatEntryDate(entry.logged_at, false)}</span>
        {entry.note && <span>{entry.note}</span>}
      </div>
    </>
  )
}

function WeightRow({ entry }) {
  return (
    <>
      <div className="tracker-entry__title">
        <strong>{Number(entry.kg)} kg</strong>
        <span>Check-in</span>
      </div>
      <div className="tracker-entry__meta">
        <span>{formatEntryDate(entry.logged_at, false)}</span>
      </div>
    </>
  )
}

export default function Tracker() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(initialState)
  const [status, setStatus] = useState('loading')
  const [notice, setNotice] = useState('')

  const requested = searchParams.get('tab')
  const activeTab = tabs.some((tab) => tab.id === requested) ? requested : 'workout'
  const tab = tabs.find((item) => item.id === activeTab)

  const refresh = useCallback(async (tabId) => {
    const result = await loaders[tabId]()
    setData((current) => ({ ...current, ...result }))
  }, [])

  useEffect(() => {
    let active = true
    setStatus('loading')
    setNotice('')

    if (!user) {
      setStatus('auth')
      return () => {
        active = false
      }
    }

    loaders[activeTab]()
      .then((result) => {
        if (!active) return
        setData((current) => ({ ...current, ...result }))
        setStatus('ready')
      })
      .catch((error) => {
        if (!active) return
        setStatus(error.status === 401 ? 'auth' : 'unavailable')
      })

    return () => {
      active = false
    }
  }, [activeTab])

  const selectTab = (tabId) => {
    setSearchParams({ tab: tabId }, { replace: true })
  }

  const handleDelete = async (kind, id) => {
    setNotice('')
    try {
      await deleteEntry(kind, id)
      await refresh(kind === 'habit' ? 'habit' : kind)
      setNotice('Entry deleted from your account.')
    } catch (error) {
      setNotice(error.message || 'Could not delete that entry.')
    }
  }

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const firstName = user?.name?.split(' ')[0] || 'friend'

  return (
    <section className="tracker-page">
      <div className="tracker-page__glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="tracker-header">
          <div>
            <Link to="/dashboard" className="tracker-back">
              <ArrowLeft size={16} aria-hidden="true" /> Back to dashboard
            </Link>
            <span className="eyebrow eyebrow--lime">Tracking studio</span>
            <h1>Small logs. Clear progress, {firstName}.</h1>
            <p>Everything you save here updates your dashboard immediately. Your data stays private.</p>
          </div>
          <span className="tracker-date">
            <CalendarDays size={16} aria-hidden="true" /> {dateLabel}
          </span>
        </Reveal>

        <nav className="tracker-tabs" role="tablist" aria-label="Tracking categories">
          {tabs.map((item) => (
            <button
              type="button"
              key={item.id}
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={activeTab === item.id}
              aria-controls={`panel-${item.id}`}
              className={activeTab === item.id ? 'is-active' : ''}
              onClick={() => selectTab(item.id)}
            >
              <item.icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {status === 'unavailable' && (
          <div className="tracker-alert" role="status">
            <Info size={18} aria-hidden="true" />
            <div>
              <strong>Storage is not connected yet</strong>
              <span>Add your MySQL settings in <code>.env</code> so new entries can be saved.</span>
            </div>
          </div>
        )}

        {status === 'auth' && (
          <div className="tracker-alert" role="status">
            <Info size={18} aria-hidden="true" />
            <div>
              <strong>Sign in to save your progress</strong>
              <span>
                <Link to="/login">Sign in to PULSE</Link> or create an account to log entries.
              </span>
            </div>
          </div>
        )}

        {notice && (
          <div className="tracker-notice" role="status" aria-live="polite">
            <Info size={16} aria-hidden="true" /> {notice}
          </div>
        )}

        <div
          className="tracker-panels"
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          <div className="row g-4">
            <div className="col-xl-7">
              <Reveal className="tracker-card">
                <div className="tracker-card__head">
                  <div>
                    <span className="eyebrow">New entry</span>
                    <h2>{tab.title}</h2>
                    <p>{tab.caption}</p>
                  </div>
                  <span className={`tracker-status tracker-status--${status}`}>
                    {status === 'loading'
                      ? 'Loading'
                      : status === 'ready'
                        ? 'Connected'
                        : status === 'auth'
                          ? 'Sign in'
                          : 'Offline'}
                  </span>
                </div>

                {status === 'loading' ? (
                  <div className="tracker-skeleton" role="status" aria-live="polite">
                    <LoaderCircle size={22} aria-hidden="true" />
                    <span>Loading your tracker…</span>
                  </div>
                ) : (
                  <fieldset className="tracker-lock" disabled={status !== 'ready'}>
                    {activeTab === 'workout' && <WorkoutForm onSaved={() => refresh('workout')} />}
                    {activeTab === 'meal' && <MealForm onSaved={() => refresh('meal')} />}
                    {activeTab === 'hydration' && <HydrationForm onSaved={() => refresh('hydration')} />}
                    {activeTab === 'habit' && (
                      <HabitForm
                        habits={data.habits}
                        checkins={data.checkins}
                        onSaved={() => refresh('habit')}
                      />
                    )}
                    {activeTab === 'sleep' && <SleepForm onSaved={() => refresh('sleep')} />}
                    {activeTab === 'weight' && <WeightForm onSaved={() => refresh('weight')} />}
                    {activeTab === 'goals' && (
                      <GoalsForm goals={data.goals} onSaved={() => refresh('goals')} />
                    )}
                  </fieldset>
                )}
              </Reveal>
            </div>

            <div className="col-xl-5">
              {activeTab === 'workout' && (
                <EntryList
                  title="Workouts"
                  caption="Your latest saved sessions."
                  entries={data.workout}
                  onDelete={(id) => handleDelete('workout', id)}
                  renderEntry={(entry) => <WorkoutRow entry={entry} />}
                  emptyText="Log your first session above and it will appear here."
                />
              )}

              {activeTab === 'meal' && (
                <EntryList
                  title="Meals"
                  caption="Your latest saved meals."
                  entries={data.meal}
                  onDelete={(id) => handleDelete('meal', id)}
                  renderEntry={(entry) => <MealRow entry={entry} />}
                  emptyText="Log your first meal above and it will appear here."
                />
              )}

              {activeTab === 'hydration' && (
                <EntryList
                  title="Water log"
                  caption="Your latest saved hydration entries."
                  entries={data.hydration}
                  onDelete={(id) => handleDelete('hydration', id)}
                  renderEntry={(entry) => <HydrationRow entry={entry} />}
                  emptyText="Add your first glass above and it will appear here."
                />
              )}

              {activeTab === 'sleep' && (
                <EntryList
                  title="Sleep log"
                  caption="Your latest saved sleep entries."
                  entries={data.sleep}
                  onDelete={(id) => handleDelete('sleep', id)}
                  renderEntry={(entry) => <SleepRow entry={entry} />}
                  emptyText="Log last night above and it will appear here."
                />
              )}

              {activeTab === 'weight' && (
                <EntryList
                  title="Weight log"
                  caption="Your latest saved check-ins."
                  entries={data.weight}
                  onDelete={(id) => handleDelete('weight', id)}
                  renderEntry={(entry) => <WeightRow entry={entry} />}
                  emptyText="Add a check-in above and it will appear here."
                />
              )}

              {activeTab === 'habit' && (
                <Reveal className="tracker-card tracker-card--aside" delay={0.08}>
                  <span className="eyebrow">Why it works</span>
                  <h2>Consistency beats intensity.</h2>
                  <p>
                    Each check-in adds a day to your streak. Missing a day resets the count, so keep the
                    habit small enough to repeat even on busy days.
                  </p>
                  <ul className="tracker-tips">
                    <li>Stack a new habit onto something you already do.</li>
                    <li>Keep the first version under five minutes.</li>
                    <li>Check in at the same time each day.</li>
                  </ul>
                  <Link to="/dashboard" className="tracker-inline-link">
                    See your streak on the dashboard
                  </Link>
                </Reveal>
              )}

              {activeTab === 'goals' && (
                <Reveal className="tracker-card tracker-card--aside" delay={0.08}>
                  <span className="eyebrow">How targets work</span>
                  <h2>Goals shape your dashboard.</h2>
                  <p>
                    These numbers become the reference points for your daily progress bars and chart
                    line. Update them any time — past entries are never deleted.
                  </p>
                  <ul className="tracker-tips">
                    <li>Movement is measured in minutes per day.</li>
                    <li>Hydration is tracked in litres per day.</li>
                    <li>Sleep and nutrition goals fill the rest of the dashboard.</li>
                  </ul>
                  <Link to="/dashboard" className="tracker-inline-link">
                    Review your dashboard
                  </Link>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
