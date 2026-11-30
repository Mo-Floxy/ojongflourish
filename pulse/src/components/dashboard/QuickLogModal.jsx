import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, X } from 'lucide-react'
import Button from '../Button.jsx'
import { quickAddOptions } from '../../data/dashboardSample.js'

const titles = {
  strength: 'Strength session',
  walk: 'Walk',
  ride: 'Ride',
  mobility: 'Mobility flow',
}

const tones = {
  strength: 'emerald',
  walk: 'lime',
  ride: 'blue',
  mobility: 'violet',
}

const intensities = [
  { value: 'easy', label: 'Easy', factor: 4 },
  { value: 'steady', label: 'Steady', factor: 7 },
  { value: 'strong', label: 'Strong', factor: 10 },
]

export default function QuickLogModal({ open, onClose, onAdd, canSave = false }) {
  const firstField = useRef(null)
  const [type, setType] = useState('strength')
  const [duration, setDuration] = useState(30)
  const [intensity, setIntensity] = useState('steady')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return undefined

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    firstField.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, saving])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const option = quickAddOptions.find((item) => item.value === type)
    const effort = intensities.find((item) => item.value === intensity)
    const minutes = Number(duration)

    setSaving(true)
    try {
      await onAdd({
        id: `entry-${Date.now()}`,
        type,
        icon: option.icon,
        title: titles[type],
        meta: `${effort.label} pace · ${canSave ? 'workout' : 'session preview'}`,
        when: `Just now, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
        duration: `${minutes} min`,
        calories: `${Math.round(minutes * effort.factor)} kcal`,
        durationMin: minutes,
        caloriesValue: Math.round(minutes * effort.factor),
        effort: effort.value,
        tone: tones[type],
        isNew: true,
      })

      setType('strength')
      setDuration(30)
      setIntensity('steady')
      onClose()
    } catch (submitError) {
      setError(submitError.message || 'Could not save this entry. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="dash-modal__backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) onClose()
          }}
        >
          <motion.div
            className="dash-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="dash-modal__head">
              <div>
                <span className="eyebrow">{canSave ? 'Saved entry' : 'Local preview'}</span>
                <h2 id="log-title">Log an activity</h2>
              </div>
              <button
                type="button"
                className="dash-modal__close"
                onClick={onClose}
                aria-label="Close activity form"
                disabled={saving}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form className="dash-modal__form" onSubmit={handleSubmit}>
              <div className="dash-modal__field">
                <label htmlFor="log-type">Activity</label>
                <select
                  id="log-type"
                  ref={firstField}
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  disabled={saving}
                >
                  {quickAddOptions.map((option) => (
                    <option value={option.value} key={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="dash-modal__field">
                <label htmlFor="log-duration">Duration in minutes</label>
                <input
                  id="log-duration"
                  type="number"
                  min="5"
                  max="240"
                  step="5"
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                  required
                  disabled={saving}
                />
              </div>

              <fieldset className="dash-modal__field dash-modal__field--effort">
                <legend>Effort</legend>
                <div className="dash-modal__options">
                  {intensities.map((item) => (
                    <label key={item.value} className={intensity === item.value ? 'is-selected' : ''}>
                      <input
                        type="radio"
                        name="intensity"
                        value={item.value}
                        checked={intensity === item.value}
                        onChange={() => setIntensity(item.value)}
                        disabled={saving}
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {error && <p className="dash-modal__error" role="alert">{error}</p>}

              <p className="dash-modal__hint">
                {canSave
                  ? 'This entry will be saved to your PULSE account and included in your totals.'
                  : 'Database not connected yet — this entry stays in this browser session only.'}
              </p>

              <div className="dash-modal__actions">
                <Button type="button" variant="outline-dark" onClick={onClose} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" variant="lime" icon={Plus} disabled={saving}>
                  {saving ? 'Saving…' : canSave ? 'Save activity' : 'Add to preview'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
