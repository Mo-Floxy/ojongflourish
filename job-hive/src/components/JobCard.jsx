import { Link } from 'react-router-dom';
import { MapPin, Clock, Bookmark, BookmarkCheck, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext.jsx';
import { matchScore } from '../utils/career.js';

export default function JobCard({ job, index = 0, compact = false }) {
  const { saved, toggleSave, markRecent, candidateProfile } = useApp();
  const isSaved = saved.includes(job.id);
  const score = matchScore(job, candidateProfile);
  return (
    <motion.article className={`job-card ${job.featured ? 'is-featured' : ''} ${compact ? 'is-compact' : ''}`} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true, amount:.2}} transition={{duration:.35, delay:Math.min(index*.04,.2)}}>
      <div className="job-card-top">
        <div className="job-company"><span className="company-logo" aria-hidden="true">{job.logo}</span><div><p className="company-name">{job.company}</p><p className="job-meta"><MapPin size={14}/> {job.location}</p></div></div>
        <button className={`icon-btn ${isSaved ? 'is-saved' : ''}`} aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`} aria-pressed={isSaved} onClick={() => toggleSave(job.id)}>{isSaved ? <BookmarkCheck size={18}/> : <Bookmark size={18}/>}</button>
      </div>
      <Link to={`/jobs/${job.id}`} className="job-title-link" onClick={() => markRecent(job.id)}><h3 className="job-title">{job.title}</h3></Link>
      <p className="job-desc">{job.description}</p>
      <div className="tag-row">{score > 0 && <span className="match-badge on-card">{score}% match</span>}<span className="tag">{job.type}</span><span className="tag">{job.level}</span>{job.remote && <span className="tag tag-remote">Remote</span>}{job.tags.slice(0,2).map(t => <span className="tag tag-muted" key={t}>{t}</span>)}</div>
      <div className="job-card-foot"><div><p className="job-salary">{job.salary}</p><p className="job-posted"><Clock size={14}/> {job.posted}</p></div><Link to={`/jobs/${job.id}`} className="btn btn-hive btn-sm" onClick={() => markRecent(job.id)}>Details <ArrowUpRight size={15}/></Link></div>
    </motion.article>
  );
}
