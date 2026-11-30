import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Auth() {
  const { login } = useApp();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const submit = (e) => { e.preventDefault(); login(email || 'demo@jobhive.com'); nav('/dashboard'); };
  return (
    <section className="section"><div className="container auth-layout">
      <div><p className="eyebrow"><ShieldCheck size={14}/> Demo authentication</p><h1>Your JobHive <span className="text-accent">workspace.</span></h1><p className="hero-copy">Sign in to save roles, track applications, and manage alerts. This demo keeps everything in your browser.</p></div>
      <form className="detail-card apply-form" onSubmit={submit}><h3>Sign in</h3><label><span>Email address</span><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label><span>Password</span><input required type="password" placeholder="••••••••"/></label><button className="btn btn-hive w-100 justify-content-center" type="submit"><LogIn size={16}/> Continue</button><p className="muted text-center">Any email works - no password is stored.</p></form>
    </div></section>
  );
}
