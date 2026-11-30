import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal.jsx'

export default function ActivityFeed({ activities, live = false }) {
  return (
    <Reveal className="dash-panel dash-panel--feed" delay={0.08}>
      <div className="dash-panel__head">
        <div>
          <span className="eyebrow">Recent activity</span>
          <h2>Movement log</h2>
          <p>{live ? 'Sessions saved to your account.' : 'Your latest sample sessions.'}</p>
        </div>
        <Link to="/features/workout-studio" className="dash-panel__link">
          Explore studio <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <ul className="dash-feed">
        {activities.map((activity) => (
          <li className="dash-feed__item" key={activity.id}>
            <span className={`dash-feed__icon dash-feed__icon--${activity.tone}`} aria-hidden="true">
              <activity.icon size={19} strokeWidth={2.1} />
            </span>
            <div className="dash-feed__body">
              <div className="dash-feed__line">
                <strong>{activity.title}</strong>
                {activity.isNew && <span className="dash-feed__new">Just added</span>}
              </div>
              <span>{activity.meta}</span>
            </div>
            <div className="dash-feed__meta">
              <strong>{activity.duration}</strong>
              <span>{activity.when}</span>
            </div>
            <span className="dash-feed__cal">{activity.calories}</span>
          </li>
        ))}
      </ul>

      <p className="dash-panel__note">
        {live
          ? 'Saved entries are read from your PULSE account.'
          : 'New entries stay in this browser session only.'}
      </p>
    </Reveal>
  )
}
