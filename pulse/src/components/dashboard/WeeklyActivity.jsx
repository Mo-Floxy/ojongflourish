import { TrendingUp } from 'lucide-react'
import Reveal from '../Reveal.jsx'

export default function WeeklyActivity({ chart, live = false }) {
  const max = Math.max(...chart.points.map((point) => point.value), chart.goal) * 1.12
  const description = chart.points
    .map((point) => `${point.label}: ${point.value} minutes`)
    .join(', ')

  return (
    <Reveal className="dash-panel dash-panel--chart">
      <div className="dash-panel__head">
        <div>
          <span className="eyebrow">Activity</span>
          <h2>{chart.title}</h2>
          <p>{chart.subtitle}</p>
        </div>
        <span className="dash-panel__trend">
          <TrendingUp size={15} aria-hidden="true" /> {chart.trend}
        </span>
      </div>

      <div
        className="dash-chart"
        role="img"
        aria-label={`${chart.title}. ${description}. ${chart.goalLabel}: ${chart.goal} minutes.`}
      >
        <div className="dash-chart__goal" style={{ bottom: `${(chart.goal / max) * 100}%` }} aria-hidden="true">
          <span>{chart.goal}</span>
        </div>
        {chart.points.map((point) => (
          <div className="dash-chart__col" key={point.label}>
            <div className="dash-chart__track">
              <span
                className={point.value >= chart.goal ? 'is-met' : ''}
                style={{ height: `${(point.value / max) * 100}%` }}
              >
                <em>{point.value}</em>
              </span>
            </div>
            <small>{point.label}</small>
          </div>
        ))}
      </div>

      <div className="dash-chart__foot">
        <span><i className="dash-chart__key" aria-hidden="true" /> {live ? 'Your activity' : 'Sample activity'}</span>
        <span><i className="dash-chart__goal-key" aria-hidden="true" /> {chart.goalLabel}</span>
      </div>
    </Reveal>
  )
}
