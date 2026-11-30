import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Activity, Apple, ArrowUpRight, LoaderCircle, Repeat2 } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import FormMessage from '../components/FormMessage.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const focuses = [
  { value: 'move', label: 'Move better', icon: Activity },
  { value: 'fuel', label: 'Eat smarter', icon: Apple },
  { value: 'restore', label: 'Build routines', icon: Repeat2 },
]

export default function GetStarted() {
  const { user, status, register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({
    name: '',
    email: '',
    focus: 'move',
    password: '',
    confirmPassword: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])

  if (status === 'ready' && user) return <Navigate to="/account" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setDetails([])

    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    try {
      await register({
        name: values.name,
        email: values.email,
        focus: values.focus,
        password: values.password,
      })
      navigate('/account', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
      setDetails(requestError.details || [])
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Create your account"
      title="Start your PULSE journey."
      subtitle="Set up your private space in a minute. Your focus can change whenever you do."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
            minLength="2"
            maxLength="80"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
            required
          />
        </div>

        <fieldset className="auth-focus">
          <legend>Where would you like to begin?</legend>
          <div className="auth-focus__options">
            {focuses.map((focus) => (
              <label
                key={focus.value}
                className={`auth-focus__option ${values.focus === focus.value ? 'is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="focus"
                  value={focus.value}
                  checked={values.focus === focus.value}
                  onChange={() => setValues({ ...values, focus: focus.value })}
                />
                <focus.icon size={18} aria-hidden="true" />
                <span>{focus.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="row g-3">
          <div className="col-md-6">
            <PasswordField
              id="register-password"
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={values.password}
              onChange={(event) => setValues({ ...values, password: event.target.value })}
              minLength="8"
              maxLength="72"
              required
            />
          </div>
          <div className="col-md-6">
            <PasswordField
              id="register-confirm"
              label="Confirm password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={values.confirmPassword}
              onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })}
              minLength="8"
              maxLength="72"
              required
            />
          </div>
        </div>

        <FormMessage error={error} details={details} />

        <Button
          type="submit"
          variant="lime"
          size="lg"
          className="w-100 auth-submit"
          disabled={busy}
          icon={busy ? LoaderCircle : ArrowUpRight}
        >
          {busy ? 'Creating account…' : 'Create account'}
        </Button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
