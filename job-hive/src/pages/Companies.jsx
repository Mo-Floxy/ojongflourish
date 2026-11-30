import { Link } from 'react-router-dom';
import { Building2, MapPin, ArrowUpRight, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { COMPANIES } from '../data/jobs.js';

export default function Companies() {
  const { jobs } = useApp();
  return (
    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow"><Building2 size={14}/> Companies hiring</p><h2>Teams people <span className="text-accent">want to join.</span></h2><p className="section-copy">Explore the organizations hiring on JobHive and jump straight into their open roles.</p></div></div>
      <div className="company-grid wide">
        {COMPANIES.map(c => {
          const count = jobs.filter(j => j.company === c.name).length;
          return <article className="company-card" key={c.name}>
            <div className="company-card-top"><span className="company-logo lg">{c.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</span><span className="openings">{count} open roles</span></div>
            <h3>{c.name}</h3><p className="company-role">{c.role}</p><p>{c.about}</p>
            <p className="job-meta mb-2"><MapPin size={14}/> {c.location}</p>
            <Link to={`/jobs?company=${encodeURIComponent(c.name)}`} className="inline-link">View jobs <ArrowUpRight size={14}/></Link>
          </article>;
        })}
      </div>
      <div className="cta-strip mt-5"><div><p className="eyebrow mb-1"><Briefcase size={14}/> Hiring?</p><h3>Put your roles in front of great talent.</h3></div><Link to="/auth" className="btn btn-hive">Create employer account</Link></div>
    </div></section>
  );
}
