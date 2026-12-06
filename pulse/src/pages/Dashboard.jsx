import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  Apple,
  ArrowUpRight,
  Bike,
  CalendarDays,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Info,
  MoonStar,
  Plus,
  Repeat2,
  Timer,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import Reveal from '../components/Reveal.jsx'
import ActivityFeed from '../components/dashboard/ActivityFeed.jsx'
import GoalProgress from '../components/dashboard/GoalProgress.jsx'
import HabitStreak from '../components/dashboard/HabitStreak.jsx'
import MetricCard from '../components/dashboard/MetricCard.jsx'
import QuickLogModal from '../components/dashboard/QuickLogModal.jsx'
import WeeklyActivity from '../components/dashboard/WeeklyActivity.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  goals as sampleGoals,
  habits as sampleHabits,
  initialActivities,
  periodOptions,
  quickActions,
  sampleByPeriod,
} from '../data/dashboardSample.js'
import { getTrackingSummary, logWorkout } from '../lib/tracking.js'

export default function Dashboard() {
  const { user, status: authStatus } = useAuth()
  const [period, setPeriod] = useState('week')
  const [apiStatus, setApiStatus] = useState('loading')
  const [apiSummary, setApiSummary] = useState(null)
  const [localActivities, setLocalActivities] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const closeModal = useCallback(() => setModalOpen(false), [])

  useEffect(() => {
    if (authStatus !== 'ready' || !user) {
      setApiStatus('unavailable')
      setApiSummary(null)
      return undefined
    }

    let active = true
    setApiStatus('loading')

    getTrackingSummary(period)
      .then((data) => {
        if (!active) return
        setApiSummary(data)
        setApiStatus('ready')
      })
      .catch(() => {
        if (!active) return
        setApiSummary(null)
        setApiStatus('unavailable')
      })

    return () => {
      active = false
    }
  }, [period, authStatus, user?.id])

  const canSave = apiStatus === 'ready'
  const isLive = canSave && Boolean(apiSummary?.hasData)
  const sample = sampleByPeriod[period]
  const data = isLive ? apiSummary : sample

  const metricIcons = {
    active: Activity,
    calories: Flame,
    hydration: Droplets,
    sleep: MoonStar,
    streak: Repeat2,
  }
  const goalIcons = { Move: Activity, Nourish: Apple, Hydrate: Droplets, Rest: MoonStar }
  const activityIcons = {
    strength: Dumbbell,
    walk: Footprints,
    ride: Bike,
    mobility: Timer,
    hiit: Flame,
    yoga: Activity,
    sport: Footprints,
    other: Activity,
  }

  const metrics = (data.metrics || []).map((metric) => ({
    ...metric,
    icon: metric.icon || metricIcons[metric.key] || Activity,
  }))
  const goalsData = (data.goals || sampleGoals).map((goal) => ({
    ...goal,
    icon: goal.icon || goalIcons[goal.label] || Activity,
  }))
  const activities = [...localActivities, ...(data.activities || initialActivities)].map((activity) => ({
    ...activity,
    icon: activity.icon || activityIcons[activity.type] || Activity,
  }))
  const firstName = user?.name?.split(' ')[0] || 'friend'

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const refreshSummary = useCallback(async () => {
    const refreshed = await getTrackingSummary(period)
    setApiSummary(refreshed)
  }, [period])

  const handleAdd = async (activity) => {
    if (canSave) {
      await logWorkout({
        activityType: activity.type,
        title: activity.title,
        durationMin: activity.durationMin,
        calories: activity.caloriesValue,
        effort: activity.effort,
        performedAt: new Date().toISOString(),
      })
      await refreshSummary()
      setNotice('Workout saved to your account and added to your totals.')
      return
    }

    setLocalActivities((current) => [activity, ...current])
    setNotice('Added to this preview only — nothing was saved to your account.')
  }

  const noticeContent = isLive
    ? {
        title: 'LIVE DATA · SAVED TO YOUR ACCOUNT',
        text: 'These numbers come from the activities you have logged in PULSE.',
        badge: 'Live data',
      }
    : apiStatus === 'loading'
      ? {
          title: 'SYNCING YOUR DATA',
          text: 'Fetching your saved activity from PULSE.',
          badge: 'Syncing',
        }
      : canSave
        ? {
            title: 'NO ACTIVITY YET · SAMPLE PREVIEW',
            text: 'Log your first activity to replace these samples with your own progress.',
            badge: 'Ready to track',
          }
        : {
            title: 'SAMPLE DATA · ILLUSTRATIVE ONLY',
            text: 'Saved data is unavailable right now. Start the API and database to make these metrics yours.',
            badge: 'Sample preview',
          }

  return (
    <section className="dashboard-page">
      <div className="dashboard-page__glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="dashboard-intro">
          <div>
            <span className="eyebrow eyebrow--lime">Your dashboard</span>
            <h1>{greeting}, {firstName}.</h1>
            <p>One calm place to see your movement, fuel, hydration and recovery at a glance.</p>
          </div>

          <div className="dashboard-intro__tools">
            <span className="dashboard-date">
              <CalendarDays size={16} aria-hidden="true" /> {dateLabel}
            </span>
            <div className="period-toggle" role="group" aria-label="Choose dashboard period">
              {periodOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={period === option.value ? 'is-active' : ''}
                  aria-pressed={period === option.value}
                  onClick={() => setPeriod(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Button variant="lime" icon={Plus} onClick={() => setModalOpen(true)}>
              Log activity
            </Button>
          </div>
        </Reveal>

        <Reveal className={`dashboard-notice${isLive ? ' dashboard-notice--live' : ''}`} delay={0.04}>
          <span className="dashboard-notice__icon" aria-hidden="true"><Info size={19} /></span>
          <div>
            <strong>{noticeContent.title}</strong>
            <span>{noticeContent.text}</span>
          </div>
          <span className="demo-badge">{noticeContent.badge}</span>
        </Reveal>

        {notice && (
          <div className="dash-toast" role="status" aria-live="polite">
            <Info size={16} aria-hidden="true" /> {notice}
          </div>
        )}

        <div className="dash-metrics">
          {metrics.map(({ key, ...metric }, index) => (
            <MetricCard key={key || metric.label} {...metric} delay={index * 0.05} />
          ))}
        </div>

        <div className="row g-4 dash-panels-row">
          <div className="col-xl-8">
            <WeeklyActivity chart={data.chart} live={isLive} />
          </div>
          <div className="col-xl-4">
            <GoalProgress goals={goalsData} />
          </div>
        </div>

        <div className="row g-4 dash-panels-row">
          <div className="col-xl-7">
            <ActivityFeed activities={activities} live={isLive} />
          </div>
          <div className="col-xl-5">
            <HabitStreak days={data.habits || sampleHabits} streak={isLive ? data.streak : 12} live={isLive} />
          </div>
        </div>

        <Reveal className="dash-quick" delay={0.1}>
          <div className="dash-quick__head">
            <div>
              <span className="eyebrow">Go deeper</span>
              <h2>Explore your tools</h2>
              <p>
                {canSave
                  ? 'Log meals, water, habits and sleep to make every card your own.'
                  : 'The logging tools are ready. Connect MySQL to save your entries permanently.'}
              </p>
            </div>
            <Link to="/track" className="dash-quick__account">
              Open tracker <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="dash-quick__grid">
            {quickActions.map((action) => (
              <Link to={action.to} className="dash-quick__item" key={action.label}>
                <span className="dash-quick__icon" aria-hidden="true"><action.icon size={20} /></span>
                <span>
                  <strong>{action.label}</strong>
                  <small>{action.caption}</small>
                </span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>

      <QuickLogModal
        open={modalOpen}
        onClose={closeModal}
        onAdd={handleAdd}
        canSave={canSave}
      />
    </section>
  )
}
