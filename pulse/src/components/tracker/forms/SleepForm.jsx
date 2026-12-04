import { useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { sleepQualities, todayDate } from '../../../data/trackerOptions.js'
import { logSleep } from '../../../lib/tracking.js'

const initial = { hours: 7.5, quality: 'good', loggedAt: todayDate(), note: '' }

export default function SleepForm({ onSaved }) {
  const [values, setValues] = useState(initial)
  const { busy, error, details, success, run } = useTrackerSubmit()

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const saved = await run(
      () => logSleep({ ...values, hours: Number(values.hours) }),
      'Sleep logged. Your recovery average has been updated.',
      onSaved,
    )
    if (saved) setValues({ ...initial, loggedAt: todayDate() })
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-sm-6">
          <TrackerField id="sleep-hours" label="Hours slept">
            <input
              id="sleep-hours"
              type="number"
              min="0.5"
              max="16"
              step="0.1"
              value={values.hours}
              onChange={(event) => update('hours', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="sleep-quality" label="Quality">
            <select
              id="sleep-quality"
              value={values.quality}
              onChange={(event) => update('quality', event.target.value)}
              disabled={busy}
            >
              {sleepQualities.map((option) => (
                <option value={option.value} key={option.value}>{option.label}</option>
              ))}
            </select>
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="sleep-date" label="Date">
            <input
              id="sleep-date"
              type="date"
              value={values.loggedAt}
              onChange={(event) => update('loggedAt', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="sleep-note" label="Note (optional)">
            <input
              id="sleep-note"
              type="text"
              value={values.note}
              onChange={(event) => update('note', event.target.value)}
              placeholder="e.g. Woke up once"
              maxLength="255"
              disabled={busy}
            />
          </TrackerField>
        </div>
      </div>

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Log sleep'}
      </Button>
    </form>
  )
}
