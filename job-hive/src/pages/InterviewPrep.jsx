import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck2, ArrowLeft, Check, ChevronDown, Lightbulb } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { INTERVIEW_QUESTIONS, INTERVIEW_TASKS } from '../utils/career.js';

export default function InterviewPrep() {
  const { jobs, saved, interviewTasks, toggleInterviewTask, interviewNotes, setInterviewNote } = useApp();
  const [sp, setSp] = useSearchParams();
  const [jobId, setJobId] = useState(sp.get('job') || saved[0] || jobs[0]?.id || '');
  const [open, setOpen] = useState(0);
  const job = jobs.find(j => j.id === jobId);
  const done = INTERVIEW_TASKS.filter(t => interviewTasks[t.id]).length;
  const progress = Math.round((done / INTERVIEW_TASKS.length) * 100);

  return (
    <section className="section"><div className="container post-job-layout">
      <div>
        <Link to="/career" className="inline-link mb-3"><ArrowLeft size={15} /> Back to career toolkit</Link>
        <p className="eyebrow"><CalendarCheck2 size={14} /> Interview prep</p>
        <h1 className="detail-title">Walk in <span className="text-accent">prepared.</span></h1>
        <p className="hero-copy">Use this checklist for every interview. Pick a role to keep focused notes alongside your practice.</p>

        <div className="completion-card mt-3">
          <div className="panel-head"><h3>Prep progress</h3><strong>{progress}%</strong></div>
          <div className="career-progress"><span style={{ width: `${progress}%` }} /></div>
          <p className="muted small-copy">{done} of {INTERVIEW_TASKS.length} tasks complete.</p>
        </div>

        <label className="prep-select">
          <span>Target role</span>
          <select value={jobId} onChange={e => { setJobId(e.target.value); setSp({ job: e.target.value }, { replace: true }); }}>
            <option value="">Choose a role</option>
            {jobs.map(j => <option value={j.id} key={j.id}>{j.title} · {j.company}</option>)}
          </select>
        </label>

        <div className="detail-card mt-3">
          <div className="panel-head"><h3>Checklist</h3><span className="tag tag-remote">{done}/{INTERVIEW_TASKS.length}</span></div>
          <div className="check-list stacked prep-tasks">
            {INTERVIEW_TASKS.map(task => (
              <button type="button" key={task.id} className={`prep-task ${interviewTasks[task.id] ? 'is-done' : ''}`} onClick={() => toggleInterviewTask(task.id)}>
                <span className="prep-check">{interviewTasks[task.id] ? <Check size={14} /> : null}</span>
                <span>{task.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="detail-card">
          <p className="eyebrow"><Lightbulb size={14} /> Practice questions</p>
          <h3 className="subsection-title">Say it out loud.</h3>
          <p className="modal-sub">Pick a question, then draft your answer using a specific situation, action, and result.</p>
          <div className="question-list">
            {INTERVIEW_QUESTIONS.map((question, i) => (
              <div className={`question-item ${open === i ? 'is-open' : ''}`} key={question}>
                <button type="button" onClick={() => setOpen(open === i ? -1 : i)}><span>{question}</span><ChevronDown size={16} /></button>
                {open === i && <p>Use one concrete example. Name the context, the action you personally took, and the measurable result.</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="detail-card mt-3">
          <p className="eyebrow">Focused notes</p>
          <h3 className="subsection-title">{job ? job.title : 'Choose a role'}</h3>
          <p className="modal-sub">{job ? `${job.company} · ${job.location}` : 'Select a target role to start taking notes.'}</p>
          <textarea rows="7" disabled={!jobId} value={interviewNotes[jobId] || ''} onChange={e => setInterviewNote(jobId, e.target.value)} placeholder="Key points, questions to ask, follow-up message..." />
          {job && <Link to={`/jobs/${job.id}`} className="inline-link mt-3">View role details <ArrowLeft size={14} /></Link>}
        </div>
      </div>
    </div></section>
  );
}
