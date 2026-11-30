import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ArrowRight, Sparkles, Shield, Zap, BarChart3, Star, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';
import { TESTIMONIALS } from '../data/jobs.js';

export default function Home() {
  const { jobs } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('All locations');
  const locations = useMemo(() => ['All locations', ...new Set(jobs.map(j => j.location))], [jobs]);
  const featured = jobs.filter(j => j.featured).slice(0, 4);
  const submit = (e) => { e.preventDefault(); nav(`/jobs?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`); };
  return (
    <>
      <section className="hero">
        <div className="hero-glow hero-glow-a" aria-hidden="true" /><div className="hero-glow hero-glow-b" aria-hidden="true" />
        <div className="container hero-grid">
          <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.55}}>
            <p className="eyebrow"><Sparkles size={14}/> The smarter job marketplace</p>
            <h1>Find work that <span className="text-accent">fits your life.</span></h1>
            <p className="hero-copy">Discover curated roles, save opportunities, track applications, and apply with confidence - all in one polished platform.</p>
            <form className="search-panel" role="search" onSubmit={submit}>
              <label className="search-field"><Search size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Job title, skill, or company" aria-label="Search jobs"/></label>
              <label className="search-field"><MapPin size={18}/><select value={loc} onChange={e=>setLoc(e.target.value)} aria-label="Location">{locations.map(l=><option key={l} value={l}>{l}</option>)}</select></label>
              <button type="submit" className="btn btn-hive">Search jobs <ArrowRight size={16}/></button>
            </form>
            <div className="hero-trust"><div className="avatar-stack" aria-hidden="true"><span>AF</span><span>KM</span><span>JO</span><span>+</span></div><p><strong>12k+ professionals</strong> found their next role through JobHive.</p></div>
          </motion.div>
          <motion.div className="hero-visual" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.55, delay:.1}}>
            <div className="visual-card main">
              <div className="visual-head"><div><p className="visual-label">Recommended for you</p><h3>Frontend Developer</h3></div><span className="badge-soft">Remote</span></div>
              <p className="visual-company">NovaLabs · Lagos, Nigeria</p>
              <div className="visual-tags"><span>React</span><span>TypeScript</span><span>UI</span></div>
              <div className="visual-foot"><span className="salary">$2,200 - $3,200/mo</span><Link to="/jobs/jh-1" className="btn btn-hive btn-sm">View role</Link></div>
            </div>
            <div className="visual-card float float-a"><p className="float-num">94%</p><p>Profile match</p></div>
            <div className="visual-card float float-b"><p className="float-num">{jobs.length}</p><p>Open roles</p></div>
          </motion.div>
        </div>
      </section>

      <section className="stats-strip"><div className="container stats-grid">
        {[['120+','Live listings'],['18+','Hiring companies'],['12k+','Candidates placed'],['Fast','Application flow']].map(([v,l],i)=>{ const Icon=[Zap,Shield,BarChart3,Star][i]; return <div className="stat" key={l}><span className="stat-icon"><Icon size={18}/></span><div><p className="stat-value">{v}</p><p className="stat-label">{l}</p></div></div>; })}
      </div></section>

      <section className="section"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Featured opportunities</p><h2>Roles picked for <span className="text-accent">momentum.</span></h2></div><Link to="/jobs" className="btn btn-hive btn-sm">Browse all <ArrowRight size={15}/></Link></div>
        <div className="jobs-grid">{featured.map((job,i)=><JobCard key={job.id} job={job} index={i} />)}</div>
      </div></section>

      <section className="section section-alt"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Why JobHive</p><h2>More than a <span className="text-accent">job list.</span></h2></div></div>
        <div className="feature-grid">
          {[['Smart filters','Narrow roles by category, level, type, salary, and remote work.'],['Saved jobs','Bookmark roles and come back when you are ready.'],['Application tracking','See submitted applications in your personal dashboard.'],['Job alerts','Create alerts for the kind of roles you care about.']].map(([t,d],i)=>{ const Icon=[Search,Bookmark,BarChart3,Zap][i]; return <div className="feature-card" key={t}><span className="stat-icon"><Icon size={18}/></span><h3>{t}</h3><p>{d}</p></div>; })}
        </div>
      </div></section>

      <section className="section"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Candidate stories</p><h2>Trusted by <span className="text-accent">talent.</span></h2></div></div>
        <div className="testimonial-grid">{TESTIMONIALS.map(t=><article className="feature-card testimonial" key={t.name}><div className="stars">{'★★★★★'}</div><p>“{t.quote}”</p><div className="testimonial-person"><strong>{t.name}</strong><span>{t.role}</span></div></article>)}</div>
      </div></section>
    </>
  );
}
