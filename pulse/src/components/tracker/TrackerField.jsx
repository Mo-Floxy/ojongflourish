export default function TrackerField({ id, label, hint, children, className = '' }) {
  return (
    <div className={`tracker-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  )
}

export function TrackerChoices({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="tracker-choices">
      <legend>{legend}</legend>
      <div className="tracker-choices__options">
        {options.map((option) => (
          <label key={option.value} className={value === option.value ? 'is-selected' : ''}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
