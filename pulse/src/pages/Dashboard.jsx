import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Info, Plus } from 'lucide-react'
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
  goals,
  habits,
  initialActivities,
  periodOptions,
  quickActions,
  sampleByPeriod,
} from '../data/dashboardSample.js'

export default function Dashboard() {
  const { user } = useAuth()
  const [period, setPeriod] = useState('week')
  const [activities, setActivities] = useState(initialActivities)
  const [modalOpen, setModalOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const closeModal = useCallback(() => setModalOpen(false), [])
  const data = sampleByPeriod[period]
  const firstName = user?.name?.split(' ')[0] || 'friend'

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const handleAdd = (activity) => {
    setActivities((current) => [activity, ...current])
    setNotice('Added to this preview only — nothing was saved to your account.')
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-page__glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="dashboard-intro">
          <div>
            <span className="eyebrow eyebrow--lime">Your dashboard · Phase 03</span>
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

        <Reveal className="dashboard-notice" delay={0.04}>
          <span className="dashboard-notice__icon" aria-hidden="true"><Info size={19} /></span>
          <div>
            <strong>SAMPLE DATA · ILLUSTRATIVE ONLY</strong>
            <span>Metrics below are a preview. Real tracking tools connect in the next phase.</span>
          </div>
          <span className="demo-badge">Phase 03 preview</span>
        </Reveal>

        {notice && (
          <div className="dash-toast" role="status" aria-live="polite">
            <Info size={16} aria-hidden="true" /> {notice}
          </div>
        )}

        <div className="dash-metrics">
          {data.metrics.map((metric, index) => (
            <MetricCard key={metric.label} {...metric} delay={index * 0.05} />
          ))}
        </div>

        <div className="row g-4 dash-panels-row">
          <div className="col-xl-8">
            <WeeklyActivity chart={data.chart} />
          </div>
          <div className="col-xl-4">
            <GoalProgress goals={goals} />
          </div>
        </div>

        <div className="row g-4 dash-panels-row">
          <div className="col-xl-7">
            <ActivityFeed activities={activities} />
          </div>
          <div className="col-xl-5">
            <HabitStreak days={habits} />
          </div>
        </div>

        <Reveal className="dash-quick" delay={0.1}>
          <div className="dash-quick__head">
            <div>
              <span className="eyebrow">Go deeper</span>
              <h2>Explore your tools</h2>
              <p>Each area opens its Phase 1 preview while the full tools are being built.</p>
            </div>
            <Link to="/account" className="dash-quick__account">
              Account settings <ArrowUpRight size={16} aria-hidden="true" />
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

      <QuickLogModal open={modalOpen} onClose={closeModal} onAdd={handleAdd} />
    </section>
  )
}
