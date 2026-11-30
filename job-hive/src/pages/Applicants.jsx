import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowLeft, Mail, FileText, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const STATUSES = ['Submitted', 'Reviewing', 'Interview', 'Offer', 'Rejected'];

export default function Applicants() {
  const { applications, candidateNotes, setApplicationNote, updateApplicationStatus, companyProfile, employer } = useApp();
  const [selected, setSelected] = useState(null);
  const list = applications.filter(a => a.company === companyProfile.name);
  if (!employer) return <section className="section"><div className="container empty-state"><h3>Employer sign in required</h3><Link to="/employer/auth" className="btn btn-hive">Sign in</Link></div></section>;
  return (
    <section className="section"><div className="container">
      <Link to="/employer" className="inline-link mb-3"><ArrowLeft size={15} /> Back to workspace</Link>
      <div className="section-head"><div><p className="eyebrow"><Users size={14} /> Applicant pipeline</p><h2>Review your <span className="text-accent">candidates.</span></h2><p className="section-copy">Move candidates through your hiring stages and keep private notes for your team.</p></div><div className="result-count"><strong>{list.length}</strong> applicants</div></div>
      {list.length ? (
        <div className="applicant-layout">
          <div className="dash-panel">
            {list.map(a => (
              <button className={`applicant-row ${selected?.id === a.id ? 'is-active' : ''}`} key={a.id} onClick={() => setSelected(a)}>
                <span className="company-logo">{a.name.split(' ').map(w => w[0]).join('').slice(0,2)}</span>
                <div><strong>{a.name}</strong><p className="job-meta">{a.title} · {new Date(a.date).toLocaleDateString()}</p></div>
                <span className="tag tag-remote">{a.status}</span>
              </button>
            ))}
          </div>
          <div className="detail-card">
            {selected ? (
              <>
                <p className="eyebrow">Applicant detail</p>
                <h3>{selected.name}</h3>
                <p className="modal-sub">Applied for <strong>{selected.title}</strong> at {selected.company}</p>
                <div className="applicant-contact"><span><Mail size={15} /> {selected.email}</span><span><FileText size={15} /> {new Date(selected.date).toLocaleString()}</span></div>
                {selected.note && <div className="candidate-note"><p className="eyebrow mb-1"><MessageSquare size={13} /> Candidate note</p><p>{selected.note}</p></div>}
                <label className="applicant-field"><span>Status</span><select value={selected.status} onChange={e => { updateApplicationStatus(selected.id, e.target.value); setSelected({ ...selected, status: e.target.value }); }}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
                <label className="applicant-field"><span>Private note</span><textarea rows="5" value={candidateNotes[selected.id] || ''} onChange={e => setApplicationNote(selected.id, e.target.value)} placeholder="Interview availability, strengths, next steps..." /></label>
                <a className="btn btn-hive mt-3" href={`mailto:${selected.email}`}>Email candidate</a>
              </>
            ) : <div className="empty-state"><h3>Select an applicant</h3><p>Choose a candidate from the list to review their application.</p></div>}
          </div>
        </div>
      ) : (
        <div className="empty-state"><h3>No applicants yet</h3><p>Applications submitted through JobHive will appear here for review.</p><Link to="/jobs" className="btn btn-hive">Browse jobs</Link></div>
      )}
      </div>
    </section>
  );
}
