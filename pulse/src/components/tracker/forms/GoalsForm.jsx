import { useEffect, useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { saveGoals } from '../../../lib/tracking.js'

function toForm(goals) {
  return {
    moveGoalMin: goals?.move_goal_min ?? 60,
    hydrationLitres: Number(goals?.hydration_goal_ml ?? 2400) / 1000,
    sleepGoalMin: goals?.sleep_goal_min ?? 8,
    calorieGoal: goals?.calorie_goal ?? 2200,
  }
}

export default function GoalsForm({ goals, onSaved }) {
  const [values, setValues] = useState(() => toForm(goals))
  const { busy, error, details, success, run } = useTrackerSubmit()

  useEffect(() => {
    setValues(toForm(goals))
  }, [goals])

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    await run(
      () =>
        saveGoals({
          moveGoalMin: Number(values.moveGoalMin),
          hydrationGoalMl: Math.round(Number(values.hydrationLitres) * 1000),
          sleepGoalMin: Number(values.sleepGoalMin),
          calorieGoal: Number(values.calorieGoal),
        }),
      'Targets saved. Your dashboard goals now use these numbers.',
      onSaved,
    )
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-sm-6">
          <TrackerField id="goal-move" label="Daily movement goal (minutes)">
            <input
              id="goal-move"
              type="number"
              min="5"
              max="600"
              value={values.moveGoalMin}
              onChange={(event) => update('moveGoalMin', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="goal-hydration" label="Daily hydration goal (litres)">
            <input
              id="goal-hydration"
              type="number"
              min="0.5"
              max="10"
              step="0.1"
              value={values.hydrationLitres}
              onChange={(event) => update('hydrationLitres', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="goal-sleep" label="Nightly sleep goal (hours)">
            <input
              id="goal-sleep"
              type="number"
              min="4"
              max="14"
              step="0.1"
              value={values.sleepGoalMin}
              onChange={(event) => update('sleepGoalMin', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
        <div className="col-sm-6">
          <TrackerField id="goal-calories" label="Daily nutrition goal (kcal)">
            <input
              id="goal-calories"
              type="number"
              min="800"
              max="8000"
              value={values.calorieGoal}
              onChange={(event) => update('calorieGoal', event.target.value)}
              required
              disabled={busy}
            />
          </TrackerField>
        </div>
      </div>

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Save targets'}
      </Button>
    </form>
  )
}
