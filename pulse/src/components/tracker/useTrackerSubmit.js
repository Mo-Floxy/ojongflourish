import { useState } from 'react'

export default function useTrackerSubmit() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])
  const [success, setSuccess] = useState('')

  const run = async (action, message, onSaved) => {
    setBusy(true)
    setError('')
    setDetails([])
    setSuccess('')

    try {
      await action()
      setSuccess(message)
      if (onSaved) {
        try {
          await onSaved()
        } catch {
          // The entry saved successfully; a failed list refresh is non-blocking.
        }
      }
      return true
    } catch (requestError) {
      setError(requestError.message || 'Could not save this entry.')
      setDetails(requestError.details || [])
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, details, success, run }
}
