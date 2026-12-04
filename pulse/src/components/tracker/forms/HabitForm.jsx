import { useState } from 'react'
import { ArrowUpRight, Check, Circle, LoaderCircle, Plus, Trash2 } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { habitTones, todayDate } from '../../../data/trackerOptions.js'
import { createHabit, deleteEntry, toggleHabitCheckin } from '../../../lib/tracking.js'

export default function HabitForm({ habits, checkins, onSaved }) {
  const [name, setName] = useState('')
  const [tone, setTone] = useState('emerald')
  const create = useTrackerSubmit()
  const checkin = useTrackerSubmit()
  const removal = useTrackerSubmit()

  const today = todayDate()
  const checked = new Set(
    checkins.filter((item) => item.date === today).map((item) => String(item.habit_id)),
  )

  const handleCreate = async (event) => {
    event.preventDefault()
    const saved = await create.run(() => createHabit({ name, tone }), 'Habit added to your list.', onSaved)
    if (saved) setName('')
  }

  const handleToggle = async (habit) => {
    const isChecked = checked.has(String(habit.id))
    await checkin.run(
      () => toggleHabitCheckin(habit.id, today, !isChecked),
      isChecked ? 'Check-in removed for today.' : 'Today’s check-in saved.',
      onSaved,
    )
  }

  const handleRemove = async (habit) => {
    await removal.run(() => deleteEntry('habit', habit.id), 'Habit removed.', onSaved)
  }

  return (
    <div className="tracker-form">
      <form onSubmit={handleCreate}>
        <div className="row g-3">
          <div className="col-sm-7">
            <TrackerField id="habit-name" label="New habit">
              <input
                id="habit-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Read for 10 minutes"
                maxLength="80"
                required
                disabled={create.busy}
              />
            </TrackerField>
          </div>
          <div className="col-sm-5">
            <TrackerField id="habit-tone" label="Colour">
              <select
                id="habit-tone"
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                disabled={create.busy}
              >
                {habitTones.map((option) => (
                  <option value={option.value} key={option.value}>{option.label}</option>
                ))}
              </select>
            </TrackerField>
          </div>
        </div>

        <FormMessage error={create.error} details={create.details} success={create.success} />
        <Button type="submit" variant="lime" disabled={create.busy} icon={create.busy ? LoaderCircle : Plus}>
          {create.busy ? 'Saving…' : 'Add habit'}
        </Button>
      </form>

      <div className="tracker-habits">
        <div className="tracker-habits__head">
          <h3>Today’s check-ins</h3>
          <span>{checked.size} of {habits.length} done</span>
        </div>

        {habits.length === 0 ? (
          <p className="tracker-habits__empty">Add your first habit above to start a streak.</p>
        ) : (
          <ul>
            {habits.map((habit) => {
              const done = checked.has(String(habit.id))
              return (
                <li className={done ? 'is-done' : ''} key={habit.id}>
                  <button
                    type="button"
                    className="tracker-habit-toggle"
                    onClick={() => handleToggle(habit)}
                    disabled={checkin.busy}
                    aria-pressed={done}
                  >
                    {done ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                    <span>{habit.name}</span>
                  </button>
                  <button
                    type="button"
                    className="tracker-entry__delete"
                    onClick={() => handleRemove(habit)}
                    disabled={removal.busy}
                    aria-label={`Delete habit ${habit.name}`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <FormMessage error={checkin.error} success={checkin.success} />
        <FormMessage error={removal.error} success={removal.success} />
      </div>
    </div>
  )
}
