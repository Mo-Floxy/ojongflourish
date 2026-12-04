import { useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField, { TrackerChoices } from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { activityTypes, effortOptions, nowDateTime } from '../../../data/trackerOptions.js'
import { logWorkout } from '../../../lib/tracking.js'

const initial = {
  activityType: 'strength',
  title: '',
  durationMin: 30,
  calories: 0,
  effort: 'steady',
  performedAt: nowDateTime(),
  note: '',
}

export default function WorkoutForm({ onSaved }) {
  const [values, setValues] = useState(initial)
  const { busy, error, details, success, run } = useTrackerSubmit()

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const saved = await run(
      () =>
        logWorkout({
          ...values,
          durationMin: Number(values.durationMin),
          calories: Number(values.calories),
        }),
      'Workout saved. Your dashboard totals have been updated.',
      onSaved,
    )
    if (saved) setValues({ ...initial, performedAt: nowDateTime() })
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-sm-6">
          <TrackerField id="workout-type" label="Activity type">
            <select
              id="workout-type"
              value={values.activityType}
              onChange={(event) => update('activityType', event.target.value)}
              disabled={busy}
            >
              {activityTypes.map((option) => (
                <option value={option.value} key={option.value}>{option.label}</option>
              ))}
            </select>
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="workout-title" label="Session title">
            <input
              id="workout-title"
              type="text"
              value={values.title}
              onChange={(event) => update('title', event.target.value)}
              placeholder="e.g. Upper body strength"
              maxLength="80"
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="workout-duration" label="Duration in minutes">
            <input
              id="workout-duration"
              type="number"
              min="1"
              max="600"
              value={values.durationMin}
              onChange={(event) => update('durationMin', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="workout-calories" label="Calories burned">
            <input
              id="workout-calories"
              type="number"
              min="0"
              max="10000"
              value={values.calories}
              onChange={(event) => update('calories', event.target.value)}
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="workout-when" label="When">
            <input
              id="workout-when"
              type="datetime-local"
              value={values.performedAt}
              onChange={(event) => update('performedAt', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="workout-note" label="Note (optional)">
            <input
              id="workout-note"
              type="text"
              value={values.note}
              onChange={(event) => update('note', event.target.value)}
              placeholder="How did it feel?"
              maxLength="255"
              disabled={busy}
            />
          </TrackerField>
        </div>
      </div>

      <TrackerChoices
        legend="Effort"
        name="workoutEffort"
        options={effortOptions}
        value={values.effort}
        onChange={(value) => update('effort', value)}
      />

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Save workout'}
      </Button>
    </form>
  )
}
