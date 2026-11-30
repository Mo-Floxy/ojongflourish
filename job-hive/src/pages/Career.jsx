import { Link } from 'react-router-dom';
import { Sparkles, UserRound, FileText, CalendarCheck2, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { matchLabel, matchScore, profileCompletion } from '../utils/career.js';
import JobCard from '../components/JobCard.jsx';

const TOOLS = [
  { to: '/career/profile', icon: UserRound, title: 'Profile builder', copy: 'Capture your skills, roles, location, and preferences.' },
  { to: '/career/resume', icon: FileText, title: 'Resume studio', copy: 'Turn your profile into a clean, copyable resume.' },
  { to: '/career/interview', icon: CalendarCheck2, title: 'Interview prep', copy: 'Work through a checklist and practice strong answers.' },
];

export default function Career() {
  const { jobs, saved, candidateProfile, interviewTasks } = useApp();
  const completion = profileCompletion(candidateProfile);
  const done = Object.values(interviewTasks).filter(Boolean).length;
  const matches = [...jobs]
    .map(job => ({ job, score: matchScore(job, candidateProfile) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <section className="section"><div className="container">
      <div className="section-head">
        <div>
          <p className="eyebrow"><Sparkles size={14} /> Career toolkit</p>
          <h2>Get job-hive <span className="text-accent">ready.</span></h2>
          <p className="section-copy">Build your profile once, then use it to spot stronger matches, create a resume, and prepare for interviews.</p>
        </div>
        <div className="result-count"><strong>{completion}%</strong> profile complete</div>
      </div>

      <div className="career-progress"><span style={{ width: `${completion}%` }} /></div>

      <div className="career-tools">
        {TOOLS.map(({ to, icon: Icon, title, copy }) => (
          <Link className="career-tool" to={to} key={to}>
            <span className="stat-icon"><Icon size={19} /></span>
            <h3>{title}</h3>
            <p>{copy}</p>
            <span className="inline-link">Open tool <ArrowUpRight size={14} /></span>
          </Link>
        ))}
      </div>

      <div className="dash-sections mt-4">
        <div className="dash-panel">
          <h3>Top matches for you</h3>
          {matches.length ? matches.map(({ job, score }) => (
            <div className="dash-row" key={job.id}>
              <span className="match-badge">{score}%</span>
              <div><Link to={`/jobs/${job.id}`}><strong>{job.title}</strong></Link><p className="job-meta">{job.company} · {matchLabel(score)}</p></div>
              <Link to={`/jobs/${job.id}`} className="inline-link"><ArrowUpRight size={14} /></Link>
            </div>
          )) : (
            <div className="empty-state compact-empty">
              <h3>No matches yet</h3>
              <p>Add a few skills and target roles to your profile to unlock match scores.</p>
              <Link to="/career/profile" className="btn btn-hive btn-sm">Build profile</Link>
            </div>
          )}
        </div>
        <div className="dash-panel">
          <h3>Your next steps</h3>
          <div className="check-list stacked">
            <span><CheckCircle2 size={16} /> <span>{completion === 100 ? 'Profile complete' : `Finish your profile (${completion}%)`}</span></span>
            <span><CheckCircle2 size={16} /> <span>{saved.length ? `${saved.length} saved role${saved.length > 1 ? 's' : ''} to review` : 'Save a role you like'}</span></span>
            <span><CheckCircle2 size={16} /> <span>{done ? `${done} interview prep task${done > 1 ? 's' : ''} done` : 'Start interview prep'}</span></span>
          </div>
          <Link to="/career/interview" className="btn btn-hive btn-sm mt-3">Continue prep</Link>
        </div>
      </div>

      {matches.length > 0 && (
        <div className="mt-5">
          <div className="section-head compact-head"><div><p className="eyebrow">Best fits</p><h3>Roles worth a closer look.</h3></div><Link to="/jobs?sort=match" className="inline-link">See all matches <ArrowUpRight size={14} /></Link></div>
          <div className="jobs-grid">{matches.map(({ job }, i) => <JobCard key={job.id} job={job} index={i} compact />)}</div>
        </div>
      )}
      </div>
    </section>
  );
}
