import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function EmployerAuth() {
  const { loginEmployer } = useApp();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const submit = (e) => {
    e.preventDefault();
    loginEmployer(email || 'hr@novaLabs.com', company || 'NovaLabs');
    nav('/employer');
  };
  return (
    <section className="section"><div className="container auth-layout">
      <div>
        <p className="eyebrow"><Building2 size={14} /> Employer workspace</p>
        <h1>Hire with <span className="text-accent">clarity.</span></h1>
        <p className="hero-copy">Post roles, manage your listings, review applicants, and keep your company profile polished - all from one demo workspace.</p>
        <div className="account-switch">
          <span>Looking for work?</span>
          <button className="inline-link" onClick={() => nav('/auth')}>Go to candidate sign in <ArrowRight size={14} /></button>
        </div>
      </div>
      <form className="detail-card apply-form" onSubmit={submit}>
        <h3>Employer sign in</h3>
        <label><span>Work email</span><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jobs@company.com" /></label>
        <label><span>Company name</span><input required value={company} onChange={e => setCompany(e.target.value)} placeholder="Your company" /></label>
        <label><span>Password</span><input required type="password" placeholder="••••••••" /></label>
        <button className="btn btn-hive w-100 justify-content-center" type="submit">Open employer workspace <ArrowRight size={16} /></button>
        <p className="muted text-center">Demo only - no password is stored.</p>
      </form>
      </div>
    </section>
  );
}
