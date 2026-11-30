import { Link } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Users, Building2, ArrowUpRight, PencilLine, Trash2, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Employer() {
  const { employer, postedJobs, applications, companyProfile, loginEmployer, deletePostedJob } = useApp();
  if (!employer) {
    return (
      <section className="section"><div className="container empty-state">
        <Building2 size={34} className="mb-3" />
        <h3>Sign in as an employer</h3>
        <p>Access your hiring workspace to post jobs, manage listings, and review applicants.</p>
        <button className="btn btn-hive" onClick={() => loginEmployer('hr@novalabs.com', 'NovaLabs')}>Open demo workspace</button>
      </div></section>
    );
  }
  const views = applications.filter(a => a.company === companyProfile.name);
  return (
    <section className="section"><div className="container">
      <div className="section-head">
        <div>
          <p className="eyebrow"><LayoutDashboard size={14} /> Employer workspace</p>
          <h2>Hiring overview for <span className="text-accent">{employer.name}.</span></h2>
          <p className="section-copy">Track open roles, review candidates, and keep your hiring brand up to date.</p>
        </div>
        <div className="action-row">
          <Link to="/employer/post" className="btn btn-hive btn-sm"><PlusCircle size={15} /> Post a job</Link>
          <Link to="/employer/applicants" className="btn btn-hive btn-sm"><Users size={15} /> Applicants</Link>
          <Link to="/employer/profile" className="btn btn-hive btn-sm"><PencilLine size={15} /> Edit profile</Link>
        </div>
      </div>
      <div className="dash-grid">
        <div className="dash-card"><span className="stat-icon"><PlusCircle size={18} /></span><p className="dash-value">{postedJobs.length}</p><p className="dash-label">Posted roles</p></div>
        <div className="dash-card"><span className="stat-icon"><Users size={18} /></span><p className="dash-value">{views.length}</p><p className="dash-label">Applicants</p></div>
        <div className="dash-card"><span className="stat-icon"><Building2 size={18} /></span><p className="dash-value">{companyProfile.name}</p><p className="dash-label">Company</p></div>
        <div className="dash-card"><span className="stat-icon"><ExternalLink size={18} /></span><p className="dash-value">Live</p><p className="dash-label">Workspace status</p></div>
      </div>
      <div className="dash-panel mt-4">
        <div className="panel-head"><h3>Your posted jobs</h3><Link to="/employer/post" className="inline-link"><PlusCircle size={14} /> Add role</Link></div>
        {postedJobs.length ? postedJobs.map(j => (
          <div className="dash-row" key={j.id}>
            <span className="company-logo">{j.logo || companyProfile.logo}</span>
            <div><Link to={`/jobs/${j.id}`}><strong>{j.title}</strong></Link><p className="job-meta">{j.location} · {j.type} · {j.salary}</p></div>
            <span className="tag tag-remote">{views.filter(a => a.jobId === j.id).length} applicants</span>
            <Link to={`/employer/post?edit=${j.id}`} className="icon-btn" aria-label="Edit job"><PencilLine size={15} /></Link>
            <button className="icon-btn" aria-label="Delete job" onClick={() => deletePostedJob(j.id)}><Trash2 size={15} /></button>
          </div>
        )) : <p className="muted">No jobs posted yet. <Link to="/employer/post">Create your first role</Link>.</p>}
      </div>
      </div>
    </section>
  );
}
