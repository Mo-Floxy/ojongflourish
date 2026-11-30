import Reveal from '../Reveal.jsx'

export default function GoalProgress({ goals }) {
  return (
    <Reveal className="dash-panel dash-panel--goals" delay={0.08}>
      <div className="dash-panel__head">
        <div>
          <span className="eyebrow">Daily targets</span>
          <h2>Goal progress</h2>
          <p>Sample progress across your pillars.</p>
        </div>
      </div>

      <div className="dash-goals">
        {goals.map((goal) => (
          <div className={`dash-goal dash-goal--${goal.tone}`} key={goal.label}>
            <div className="dash-goal__top">
              <span className="dash-goal__name">
                <goal.icon size={16} aria-hidden="true" />
                {goal.label}
              </span>
              <strong>{goal.value}%</strong>
            </div>
            <div
              className="dash-goal__track"
              role="progressbar"
              aria-label={`${goal.label} goal`}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={goal.value}
            >
              <span style={{ width: `${goal.value}%` }} />
            </div>
            <small>{goal.caption}</small>
          </div>
        ))}
      </div>

      <p className="dash-panel__note">Illustrative values — tracking connects in the next phase.</p>
    </Reveal>
  )
}
