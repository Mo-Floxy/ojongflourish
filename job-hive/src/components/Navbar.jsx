import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Bookmark, LayoutDashboard, Menu, X, LogIn, LogOut, Building2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { saved, user, logout, employer, logoutEmployer } = useApp();
  const nav = useNavigate();
  const close = () => setOpen(false);
  const L = ({ to, children }) => <NavLink to={to} className={({isActive}) => `nav-link-custom ${isActive ? 'is-active' : ''}`} onClick={close}>{children}</NavLink>;
  return (
    <header className="site-nav-wrap">
      <nav className="container site-nav" aria-label="Primary">
        <Link className="brand" to="/" onClick={close}><span className="brand-mark"><BriefcaseBusiness size={18} /></span><span>Job<span className="brand-accent">Hive</span></span></Link>
        <button className="nav-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        <div className={`nav-links ${open ? 'is-open' : ''}`}>
          <L to="/jobs">Find Jobs</L>
          <L to="/companies">Companies</L>
          <L to="/dashboard"><span className="inline-flex"><LayoutDashboard size={15}/> Dashboard</span></L>
          <L to="/career"><span className="inline-flex"><Sparkles size={15}/> Career tools</span></L>
          <L to="/employer"><span className="inline-flex"><Building2 size={15}/> For employers</span></L>
          <Link to="/jobs?saved=1" className="saved-pill" onClick={close}><Bookmark size={16}/> Saved <span className="saved-count">{saved.length}</span></Link>
          {employer ? (
            <button className="saved-pill" onClick={() => { logoutEmployer(); close(); nav('/'); }}><LogOut size={16}/> {employer.name.split(' ')[0]}</button>
          ) : user ? (
            <button className="saved-pill" onClick={() => { logout(); close(); nav('/'); }}><LogOut size={16}/> {user.name.split(' ')[0]}</button>
          ) : (
            <Link to="/auth" className="btn btn-hive btn-sm" onClick={close}><LogIn size={15}/> Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
