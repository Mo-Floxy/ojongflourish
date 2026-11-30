import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import FormMessage from '../components/FormMessage.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { user, status, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [details, setDetails] = useState([])

  const from = location.state?.from?.pathname || '/account'

  if (status === 'ready' && user) return <Navigate to={from} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setDetails([])

    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
      setDetails(requestError.details || [])
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Good to see you again."
      subtitle="Sign in to your PULSE account and pick up your rhythm where you left off."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
            required
          />
        </div>

        <PasswordField
          id="login-password"
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={values.password}
          onChange={(event) => setValues({ ...values, password: event.target.value })}
          required
        />

        <FormMessage error={error} details={details} />

        <Button
          type="submit"
          variant="dark"
          size="lg"
          className="w-100 auth-submit"
          disabled={busy}
          icon={busy ? LoaderCircle : ArrowUpRight}
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>

        <p className="auth-switch">
          New to PULSE? <Link to="/get-started">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
