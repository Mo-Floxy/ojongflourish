import { useEffect, useState } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';

export default function ApplicationModal({ job, onClose }) {
  const [sent, setSent] = useState(false);
  useEffect(() => {
    setSent(false);
    if (!job) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [job, onClose]);

  if (!job) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Apply to ${job.title}`} onClick={onClose}>
      <div className="apply-modal" onClick={e => e.stopPropagation()}>
        <button className="icon-btn modal-close" aria-label="Close" onClick={onClose}><X size={18} /></button>
        {sent ? (
          <div className="sent-state">
            <span className="sent-icon"><CheckCircle2 size={28} /></span>
            <h3>Application sent!</h3>
            <p>Your application for <strong>{job.title}</strong> at <strong>{job.company}</strong> has been submitted. This is a demo flow - no data was sent.</p>
            <button className="btn btn-hive" onClick={onClose}>Back to jobs</button>
          </div>
        ) : (
          <>
            <p className="eyebrow">Apply now</p>
            <h3>{job.title}</h3>
            <p className="modal-sub">{job.company} · {job.location} · {job.salary}</p>
            <form className="apply-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <label><span>Full name</span><input required placeholder="Your name" /></label>
              <label><span>Email</span><input required type="email" placeholder="you@example.com" /></label>
              <label><span>Short note</span><textarea rows="4" placeholder="Why you're a great fit..." /></label>
              <button type="submit" className="btn btn-hive w-100 justify-content-center">Submit application <Send size={16} /></button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
