import { Link } from 'react-router-dom';
import { Bookmark, Send, Bell, History, User, Trash2, ExternalLink, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { matchScore, profileCompletion } from '../utils/career.js';

export default function Dashboard() {
  const { user, saved, jobs, applications, alerts, removeAlert, recent, login, candidateProfile } = useApp();
  const savedJobs = jobs.filter(j => saved.includes(j.id));
  const recentJobs = jobs.filter(j => recent.includes(j.id));
  const completion = profileCompletion(candidateProfile);
  const topMatches = [...jobs].map(j => ({ job: j, score: matchScore(j, candidateProfile) })).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0,2);
  return (
    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow"><User size={14}/> Your workspace</p><h2>Welcome{user ? `, ${user.name.split(' ')[0]}` : ' to JobHive'}.</h2><p className="section-copy">Everything you have saved, applied to, and asked us to watch - all in one place.</p></div><div className="action-row"><Link to="/career" className="btn btn-hive btn-sm"><Sparkles size={15}/> Career tools</Link>{!user && <button className="btn btn-hive btn-sm" onClick={()=>login('demo@jobhive.com')}>Sign in as demo</button>}</div></div>
      <div className="dash-grid">
        <div className="dash-card"><span className="stat-icon"><Bookmark size={18}/></span><p className="dash-value">{saved.length}</p><p className="dash-label">Saved jobs</p></div>
        <div className="dash-card"><span className="stat-icon"><Send size={18}/></span><p className="dash-value">{applications.length}</p><p className="dash-label">Applications</p></div>
        <div className="dash-card"><span className="stat-icon"><Bell size={18}/></span><p className="dash-value">{alerts.length}</p><p className="dash-label">Active alerts</p></div>
        <div className="dash-card"><span className="stat-icon"><History size={18}/></span><p className="dash-value">{recent.length}</p><p className="dash-label">Recently viewed</p></div>
      </div>
      <div className="dash-sections">
        <div className="dash-panel">
          <div className="panel-head"><h3>Career readiness</h3><strong>{completion}%</strong></div>
          <div className="career-progress"><span style={{ width: `${completion}%` }} /></div>
          {topMatches.length ? topMatches.map(({ job, score }) => <div className="dash-row" key={job.id}><span className="match-badge">{score}%</span><div><Link to={`/jobs/${job.id}`}><strong>{job.title}</strong></Link><p className="job-meta">{job.company}</p></div></div>) : <p className="muted">Build your profile to unlock role match scores.</p>}
          <Link to="/career" className="inline-link mt-3">Open career toolkit <ExternalLink size={14}/></Link>
        </div>
        <div className="dash-panel"><h3>Saved roles</h3>{savedJobs.length ? savedJobs.map(j=><div className="dash-row" key={j.id}><span className="company-logo">{j.logo}</span><div><Link to={`/jobs/${j.id}`}><strong>{j.title}</strong></Link><p className="job-meta">{j.company} · {j.location}</p></div><Link to={`/jobs/${j.id}`} className="inline-link"><ExternalLink size={14}/></Link></div>) : <p className="muted">No saved roles yet. <Link to="/jobs">Browse jobs</Link>.</p>}</div>
        <div className="dash-panel"><h3>Applications</h3>{applications.length ? applications.map(a=><div className="dash-row" key={a.id}><span className="tag tag-remote">{a.status}</span><div><strong>{a.title}</strong><p className="job-meta">{a.company} · {new Date(a.date).toLocaleDateString()}</p></div></div>) : <p className="muted">No applications yet. <Link to="/jobs">Find a role</Link>.</p>}</div>
        <div className="dash-panel"><h3>Job alerts</h3>{alerts.length ? alerts.map(a=><div className="dash-row" key={a.id}><span className="stat-icon"><Bell size={16}/></span><div><strong>{a.q || 'All roles'}</strong><p className="job-meta">{[a.category,a.location,a.level].filter(Boolean).filter(v=>v!=='All'&&v!=='All locations').join(' · ') || 'Any criteria'}</p></div><button className="icon-btn" onClick={()=>removeAlert(a.id)} aria-label="Remove alert"><Trash2 size={15}/></button></div>) : <p className="muted">No alerts yet. Save a search from the <Link to="/jobs">jobs page</Link>.</p>}</div>
        <div className="dash-panel"><h3>Recently viewed</h3>{recentJobs.length ? recentJobs.map(j=><div className="dash-row" key={j.id}><span className="company-logo">{j.logo}</span><div><Link to={`/jobs/${j.id}`}><strong>{j.title}</strong></Link><p className="job-meta">{j.company}</p></div></div>) : <p className="muted">Roles you view will appear here.</p>}</div>
      </div>
    </div></section>
  );
}
