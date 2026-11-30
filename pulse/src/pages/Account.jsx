import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, LogOut, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react'
import Button from '../components/Button.jsx'
import FormMessage from '../components/FormMessage.jsx'
import PasswordField from '../components/PasswordField.jsx'
import Reveal from '../components/Reveal.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const focusLabels = {
  move: 'Move better',
  fuel: 'Eat smarter',
  restore: 'Build routines',
}

export default function Account() {
  const { user, status, logout, updateProfile, changePassword } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState({ name: '', email: '', focus: 'move' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [profileBusy, setProfileBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
        focus: user.focus || 'move',
      })
    }
  }, [user])

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  const handleProfile = async (event) => {
    event.preventDefault()
    setProfileBusy(true)
    setProfileError('')
    setProfileSuccess('')
    try {
      await updateProfile(profile)
      setProfileSuccess('Your profile has been updated.')
    } catch (error) {
      setProfileError(error.message)
    } finally {
      setProfileBusy(false)
    }
  }

  const handlePassword = async (event) => {
    event.preventDefault()
    setPasswordBusy(true)
    setPasswordError('')
    setPasswordSuccess('')
    try {
      await changePassword(passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      setPasswordSuccess('Your password has been changed.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordBusy(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="route-loader" role="status" aria-live="polite">
        <LoaderCircle size={28} aria-hidden="true" />
        <span>Preparing your space…</span>
      </div>
    )
  }

  const initials = (user?.name || 'P')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <section className="account-page">
      <div className="account-page__glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="account-header">
          <div>
            <span className="eyebrow eyebrow--lime">Your PULSE account</span>
            <h1>Welcome back, {user?.name?.split(' ')[0] || 'friend'}.</h1>
            <p>This is your private space. More personalized tools unlock here in the next phases.</p>
          </div>
          <Button variant="outline-light" icon={LogOut} onClick={handleLogout}>
            Sign out
          </Button>
        </Reveal>

        <div className="row g-4 account-grid">
          <div className="col-lg-4">
            <Reveal className="account-card account-profile">
              <span className="account-profile__avatar" aria-hidden="true">{initials}</span>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <dl>
                <div>
                  <dt>Starting focus</dt>
                  <dd>{focusLabels[user?.focus] || 'Not set'}</dd>
                </div>
                <div>
                  <dt>Member since</dt>
                  <dd>
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString(undefined, {
                          month: 'long',
                          year: 'numeric',
                        })
                      : '—'}
                  </dd>
                </div>
              </dl>
              <div className="account-profile__trust">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Protected route · session active</span>
              </div>
            </Reveal>

            <Reveal className="account-card account-next" delay={0.1}>
              <Sparkles size={22} aria-hidden="true" />
              <h3>Your dashboard is ready</h3>
              <p>Activity summaries, goals and charts are live as a clear sample preview.</p>
              <Button to="/dashboard" variant="lime" size="sm" icon={ArrowUpRight} className="mt-3">
                Open dashboard
              </Button>
              <span className="account-next__phase">Phase 03</span>
            </Reveal>
          </div>

          <div className="col-lg-8">
            <Reveal className="account-card account-form-card" delay={0.1}>
              <span className="eyebrow">Profile details</span>
              <h2>Keep your details current.</h2>
              <form onSubmit={handleProfile}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="auth-field">
                      <label htmlFor="profile-name">Full name</label>
                      <input
                        id="profile-name"
                        type="text"
                        value={profile.name}
                        onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                        minLength="2"
                        maxLength="80"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="auth-field">
                      <label htmlFor="profile-email">Email address</label>
                      <input
                        id="profile-email"
                        type="email"
                        value={profile.email}
                        onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                <fieldset className="auth-focus mt-3">
                  <legend>Starting focus</legend>
                  <div className="auth-focus__options">
                    {Object.entries(focusLabels).map(([value, label]) => (
                      <label
                        key={value}
                        className={`auth-focus__option ${profile.focus === value ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="profileFocus"
                          value={value}
                          checked={profile.focus === value}
                          onChange={() => setProfile({ ...profile, focus: value })}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <FormMessage error={profileError} success={profileSuccess} />
                <Button
                  type="submit"
                  variant="dark"
                  className="mt-3"
                  disabled={profileBusy}
                  icon={profileBusy ? LoaderCircle : ArrowUpRight}
                >
                  {profileBusy ? 'Saving…' : 'Save changes'}
                </Button>
              </form>
            </Reveal>

            <Reveal className="account-card account-form-card" delay={0.2}>
              <span className="eyebrow">Security</span>
              <h2>Change your password.</h2>
              <form onSubmit={handlePassword}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <PasswordField
                      id="current-password"
                      label="Current password"
                      autoComplete="current-password"
                      value={passwords.currentPassword}
                      onChange={(event) =>
                        setPasswords({ ...passwords, currentPassword: event.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <PasswordField
                      id="new-password"
                      label="New password"
                      autoComplete="new-password"
                      minLength="8"
                      maxLength="72"
                      value={passwords.newPassword}
                      onChange={(event) =>
                        setPasswords({ ...passwords, newPassword: event.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <FormMessage error={passwordError} success={passwordSuccess} />
                <Button
                  type="submit"
                  variant="dark"
                  className="mt-3"
                  disabled={passwordBusy}
                  icon={passwordBusy ? LoaderCircle : ShieldCheck}
                >
                  {passwordBusy ? 'Updating…' : 'Update password'}
                </Button>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
