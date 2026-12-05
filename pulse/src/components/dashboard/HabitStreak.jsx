import { Check, Flame } from 'lucide-react'
import Reveal from '../Reveal.jsx'

export default function HabitStreak({ days, streak = 12, live = false }) {
  const completed = days.filter((day) => day.complete).length
  const remaining = days.length - completed
  const summary = live
    ? remaining === 0
      ? 'Every day checked in this week. Strong consistency.'
      : `${remaining} more check-in${remaining === 1 ? '' : 's'} to close the week.`
    : 'Momentum looks steady. One more check-in closes the week.'

  return (
    <Reveal className="dash-panel dash-panel--habits" delay={0.16}>
      <div className="dash-panel__head">
        <div>
          <span className="eyebrow">Consistency</span>
          <h2>Habit streak</h2>
          <p>{live ? 'Check-ins saved to your account.' : 'Sample check-ins this week.'}</p>
        </div>
        <span className="dash-streak-badge">
          <Flame size={15} aria-hidden="true" /> {streak} {streak === 1 ? 'day' : 'days'}
        </span>
      </div>

      <div
        className="dash-habit-grid"
        role="list"
        aria-label={`${completed} of ${days.length} habit days completed`}
      >
        {days.map((day) => (
          <div
            className={`dash-habit ${day.complete ? 'is-complete' : ''}`}
            key={day.label}
            role="listitem"
            aria-label={`${day.label}: ${day.complete ? 'complete' : 'not complete'}`}
          >
            <span>{day.label}</span>
            <i aria-hidden="true">{day.complete ? <Check size={18} strokeWidth={3} /> : null}</i>
          </div>
        ))}
      </div>

      <div className="dash-habit-summary">
        <div>
          <strong>{completed}/{days.length}</strong>
          <span>days complete</span>
        </div>
        <p>{summary}</p>
      </div>
    </Reveal>
  )
}
