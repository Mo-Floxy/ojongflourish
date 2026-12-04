import { useState } from 'react'
import { ArrowUpRight, Droplets, LoaderCircle } from 'lucide-react'
import Button from '../../Button.jsx'
import FormMessage from '../../FormMessage.jsx'
import TrackerField from '../TrackerField.jsx'
import useTrackerSubmit from '../useTrackerSubmit.js'
import { nowDateTime } from '../../../data/trackerOptions.js'
import { logHydration } from '../../../lib/tracking.js'

const quickAmounts = [250, 500, 750]

export default function HydrationForm({ onSaved }) {
  const [amountMl, setAmountMl] = useState(500)
  const [loggedAt, setLoggedAt] = useState(nowDateTime())
  const { busy, error, details, success, run } = useTrackerSubmit()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const saved = await run(
      () => logHydration({ amountMl: Number(amountMl), loggedAt }),
      'Water logged. Your hydration total has been updated.',
      onSaved,
    )
    if (saved) setLoggedAt(nowDateTime())
  }

  return (
    <form className="tracker-form" onSubmit={handleSubmit}>
      <TrackerField id="hydration-amount" label="Amount in millilitres" hint="Between 50 ml and 3,000 ml per entry.">
        <input
          id="hydration-amount"
          type="number"
          min="50"
          max="3000"
          step="50"
          value={amountMl}
          onChange={(event) => setAmountMl(event.target.value)}
          required
          disabled={busy}
        />
      </TrackerField>

      <div className="tracker-quick-amounts" role="group" aria-label="Common glass sizes">
        {quickAmounts.map((amount) => (
          <button
            type="button"
            key={amount}
            className={Number(amountMl) === amount ? 'is-active' : ''}
            onClick={() => setAmountMl(amount)}
            disabled={busy}
          >
            <Droplets size={15} aria-hidden="true" /> {amount} ml
          </button>
        ))}
      </div>

      <TrackerField id="hydration-when" label="When">
        <input
          id="hydration-when"
          type="datetime-local"
          value={loggedAt}
          onChange={(event) => setLoggedAt(event.target.value)}
          required
          disabled={busy}
        />
      </TrackerField>

      <FormMessage error={error} details={details} success={success} />
      <Button type="submit" variant="lime" disabled={busy} icon={busy ? LoaderCircle : ArrowUpRight}>
        {busy ? 'Saving…' : 'Add water'}
      </Button>
    </form>
  )
}
