import { useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { todayDate } from '../../../data/trackerOptions.js'
import { logWeight } from '../../../lib/tracking.js'

const initial = { kg: 70, loggedAt: todayDate() }

export default function WeightForm({ onSaved }) {
  const [values, setValues] = useState(initial)
  const { busy, error, details, success, run } = useTrackerSubmit()

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const saved = await run(
      () => logWeight({ ...values, kg: Number(values.kg) }),
      'Weight logged.',
      onSaved,
    )
    if (saved) setValues({ ...initial, loggedAt: todayDate() })
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-sm-6">
          <TrackerField id="weight-kg" label="Weight in kilograms" hint="Between 20 kg and 400 kg.">
            <input
              id="weight-kg"
              type="number"
              min="20"
              max="400"
              step="0.1"
              value={values.kg}
              onChange={(event) => update('kg', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="weight-date" label="Date">
            <input
              id="weight-date"
              type="date"
              value={values.loggedAt}
              onChange={(event) => update('loggedAt', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
      </div>

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Log weight'}
      </Button>
    </form>
  )
}
