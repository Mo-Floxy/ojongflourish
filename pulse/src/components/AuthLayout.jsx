import { Link } from 'react-router-dom'
import { ArrowLeft, Database, LockKeyhole, ShieldCheck } from 'lucide-react'
import Reveal from './Reveal.jsx'

const benefits = [
  { icon: LockKeyhole, text: 'Secure sign in with protected account routes.' },
  { icon: Database, text: 'Your profile stored in MySQL, ready for future phases.' },
  { icon: ShieldCheck, text: 'Passwords are hashed and never stored in plain text.' },
]

export default function AuthLayout({
  eyebrow,
  title,
  subtitle,
  backTo = '/',
  backLabel = 'Back to home',
  children,
}) {
  return (
    <section className="auth-page">
      <div className="auth-page__glow" aria-hidden="true" />
      <div className="container">
        <div className="row g-0 auth-shell">
          <div className="col-lg-6 auth-shell__form">
            <Reveal>
              <Link to={backTo} className="auth-back">
                <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
              </Link>
              <span className="eyebrow eyebrow--lime">{eyebrow}</span>
              <h1>{title}</h1>
              <p className="auth-shell__subtitle">{subtitle}</p>
              <div className="auth-shell__body">{children}</div>
            </Reveal>
          </div>

          <div className="col-lg-6 auth-shell__aside">
            <div className="auth-shell__image" aria-hidden="true">
              <img src="/images/uploads/lifestyle.png" alt="" />
            </div>
            <div className="auth-shell__aside-content">
              <span className="eyebrow eyebrow--lime">Your private space</span>
              <h2>Built for your rhythm.</h2>
              <p>
                One account will connect your future workouts, nutrition, hydration, sleep and
                progress.
              </p>
              <ul>
                {benefits.map((benefit) => (
                  <li key={benefit.text}>
                    <benefit.icon size={18} aria-hidden="true" />
                    <span>{benefit.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
