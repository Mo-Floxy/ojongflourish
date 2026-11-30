import Reveal from '../Reveal.jsx'

export default function MetricCard({ icon: Icon, label, value, unit, note, tone, delay = 0 }) {
  return (
    <Reveal className={`dash-metric dash-metric--${tone}`} delay={delay}>
      <span className="dash-metric__icon" aria-hidden="true">
        <Icon size={19} strokeWidth={2.2} />
      </span>
      <span className="dash-metric__label">{label}</span>
      <span className="dash-metric__value">
        {value}
        <small>{unit}</small>
      </span>
      <span className="dash-metric__note">{note}</span>
    </Reveal>
  )
}
