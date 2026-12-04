import { useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { mealTypes, nowDateTime } from '../../../data/trackerOptions.js'
import { logMeal } from '../../../lib/tracking.js'

const initial = {
  mealType: 'breakfast',
  foods: '',
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  loggedAt: nowDateTime(),
}

export default function MealForm({ onSaved }) {
  const [values, setValues] = useState(initial)
  const { busy, error, details, success, run } = useTrackerSubmit()

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const saved = await run(
      () =>
        logMeal({
          ...values,
          calories: Number(values.calories),
          protein: Number(values.protein),
          carbs: Number(values.carbs),
          fat: Number(values.fat),
        }),
      'Meal logged. Your nutrition total has been updated.',
      onSaved,
    )
    if (saved) setValues({ ...initial, loggedAt: nowDateTime() })
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-sm-6">
          <TrackerField id="meal-type" label="Meal">
            <select
              id="meal-type"
              value={values.mealType}
              onChange={(event) => update('mealType', event.target.value)}
              disabled={busy}
            >
              {mealTypes.map((option) => (
                <option value={option.value} key={option.value}>{option.label}</option>
              ))}
            </select>
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="meal-when" label="When">
            <input
              id="meal-when"
              type="datetime-local"
              value={values.loggedAt}
              onChange={(event) => update('loggedAt', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-12">
          <TrackerField id="meal-foods" label="What did you eat?">
            <input
              id="meal-foods"
              type="text"
              value={values.foods}
              onChange={(event) => update('foods', event.target.value)}
              placeholder="e.g. Oats, berries and yoghurt"
              maxLength="255"
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="meal-calories" label="Calories">
            <input
              id="meal-calories"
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
          <TrackerField id="meal-protein" label="Protein (g)">
            <input
              id="meal-protein"
              type="number"
              min="0"
              max="1000"
              step="0.1"
              value={values.protein}
              onChange={(event) => update('protein', event.target.value)}
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="meal-carbs" label="Carbs (g)">
            <input
              id="meal-carbs"
              type="number"
              min="0"
              max="1000"
              step="0.1"
              value={values.carbs}
              onChange={(event) => update('carbs', event.target.value)}
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="meal-fat" label="Fat (g)">
            <input
              id="meal-fat"
              type="number"
              min="0"
              max="1000"
              step="0.1"
              value={values.fat}
              onChange={(event) => update('fat', event.target.value)}
              disabled={busy}
            />
          </TrackerField>
        </div>
      </div>

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Log meal'}
      </Button>
    </form>
  )
}
