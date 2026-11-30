import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Building2, CheckCircle2, ArrowLeft, Send, Bookmark, BookmarkCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';
import { matchLabel, matchScore } from '../utils/career.js';

export default function JobDetails() {
  const { id } = useParams();
  const { jobs, saved, toggleSave, applyToJob, applications, user, markRecent, candidateProfile } = useApp();
  const job = jobs.find(j => j.id === id);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: user?.name || candidateProfile.fullName || '', email: user?.email || candidateProfile.email || '', note: '' });
  useEffect(() => { if (job) markRecent(job.id); }, [job?.id]);
  useEffect(() => { if (user) setForm(f => ({ ...f, name: f.name || user.name, email: f.email || user.email })); }, [user]);
  const score = job ? matchScore(job, candidateProfile) : 0;
  const related = useMemo(() => jobs.filter(j => j.id !== id && (j.category === job?.category || j.company === job?.company)).slice(0, 3), [jobs, id, job]);
  const applied = applications.some(a => a.jobId === id);
  if (!job) return <section className="section"><div className="container empty-state"><h3>Job not found</h3><p>The role you’re looking for doesn’t exist.</p><Link to="/jobs" className="btn btn-hive">Browse jobs</Link></div></section>;
  const isSaved = saved.includes(job.id);
  const submit = (e) => { e.preventDefault(); applyToJob({ jobId: job.id, title: job.title, company: job.company, name: form.name, email: form.email, note: form.note }); setSent(true); };
  return (
    <section className="section"><div className="container detail-layout">
      <div>
        <Link to="/jobs" className="inline-link mb-3"><ArrowLeft size={15}/> Back to jobs</Link>
        <div className="detail-card">
          <div className="detail-head">
            <div className="job-company"><span className="company-logo lg">{job.logo}</span><div><p className="eyebrow mb-1">{job.category}</p><h1 className="detail-title">{job.title}</h1><p className="detail-company"><Building2 size={16}/> {job.company}</p></div></div>
            <button className={`icon-btn ${isSaved ? 'is-saved':''}`} onClick={()=>toggleSave(job.id)} aria-label="Save job">{isSaved ? <BookmarkCheck size={18}/> : <Bookmark size={18}/>}</button>
          </div>
          <div className="detail-meta">
            <span><MapPin size={15}/> {job.location}</span><span><Clock size={15}/> {job.posted}</span><span><DollarSign size={15}/> {job.salary}</span><span className="tag tag-remote">{job.type}</span>{job.remote && <span className="tag tag-remote">Remote</span>}
          </div>
          {score > 0 && <div className="match-callout"><span className="match-badge">{score}%</span><p><strong>{matchLabel(score)}</strong> based on your profile skills and preferences. <Link to="/career/profile" className="inline-link">Tune profile</Link></p></div>}
          <p className="detail-desc">{job.description}</p>
          <div className="detail-section"><h3>Responsibilities</h3><ul className="check-list">{job.responsibilities.map(r=><li key={r}><CheckCircle2 size={16}/><span>{r}</span></li>)}</ul></div>
          <div className="detail-section"><h3>Requirements</h3><ul className="check-list">{job.requirements.map(r=><li key={r}><CheckCircle2 size={16}/><span>{r}</span></li>)}</ul></div>
          <div className="detail-section"><h3>Benefits</h3><div className="tag-row">{job.benefits.map(b=><span className="tag" key={b}>{b}</span>)}</div></div>
        </div>
        {related.length > 0 && <div className="mt-4"><h3 className="subsection-title">Related roles</h3><div className="jobs-grid">{related.map((j,i)=><JobCard key={j.id} job={j} index={i} compact />)}</div></div>}
      </div>
      <aside className="apply-aside">
        <div className="detail-card sticky-card">
          {sent || applied ? (
            <div className="sent-state"><span className="sent-icon"><CheckCircle2 size={28}/></span><h3>Application submitted</h3><p>Your application for <strong>{job.title}</strong> at <strong>{job.company}</strong> is tracked in your dashboard.</p><Link to="/dashboard" className="btn btn-hive">Open dashboard</Link></div>
          ) : (
            <>
              <p className="eyebrow">Apply for this role</p><h3>{job.title}</h3><p className="modal-sub">{job.company} · {job.location}</p>
              <form className="apply-form" onSubmit={submit}>
                <label><span>Full name</span><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>
                <label><span>Email</span><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>
                <label><span>Short note</span><textarea rows="4" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Why you're a great fit..."/></label>
                <button type="submit" className="btn btn-hive w-100 justify-content-center">Submit application <Send size={16}/></button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div></section>
  );
}
