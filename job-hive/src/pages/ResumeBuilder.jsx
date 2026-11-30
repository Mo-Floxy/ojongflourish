import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, Copy, Download, Check, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { resumeText } from '../utils/career.js';

export default function ResumeBuilder() {
  const { candidateProfile } = useApp();
  const [copied, setCopied] = useState(false);
  const text = resumeText(candidateProfile);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };
  const download = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(candidateProfile.fullName || 'resume').replace(/\s+/g, '-').toLowerCase()}-resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section"><div className="container post-job-layout">
      <div>
        <Link to="/career" className="inline-link mb-3"><ArrowLeft size={15} /> Back to career toolkit</Link>
        <p className="eyebrow"><FileText size={14} /> Resume studio</p>
        <h1 className="detail-title">A resume that stays <span className="text-accent">in sync.</span></h1>
        <p className="hero-copy">Your profile becomes a clean, structured resume you can copy, download, or print. Update your profile any time and come back here.</p>
        <div className="action-row mt-3">
          <button className="btn btn-hive btn-sm" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy text'}</button>
          <button className="btn btn-hive btn-sm" onClick={download}><Download size={15} /> Download</button>
          <button className="btn btn-hive btn-sm" onClick={() => window.print()}><Printer size={15} /> Print</button>
        </div>
        {!candidateProfile.fullName && <div className="notice mt-3">Your resume is empty. <Link to="/career/profile">Add your profile details</Link> to generate it.</div>}
      </div>

      <div>
        <div className="resume-paper" id="resume-preview">
          <header className="resume-head">
            <h2>{candidateProfile.fullName || 'Your Name'}</h2>
            <p className="resume-headline">{candidateProfile.headline || 'Your professional headline'}</p>
            <p className="resume-contact">{[candidateProfile.location, candidateProfile.email, candidateProfile.phone, candidateProfile.website].filter(Boolean).join(' · ') || 'Location · Email · Phone · Website'}</p>
          </header>
          <section className="resume-section">
            <h3>Summary</h3>
            <p>{candidateProfile.summary || 'Write a short summary of your experience, strengths, and the impact you make.'}</p>
          </section>
          <section className="resume-section">
            <h3>Skills</h3>
            <div className="tag-row">{candidateProfile.skills.length ? candidateProfile.skills.map(skill => <span className="tag" key={skill}>{skill}</span>) : <span className="muted">Add skills in your profile.</span>}</div>
          </section>
          <section className="resume-section">
            <h3>Experience</h3>
            {candidateProfile.experience.length ? candidateProfile.experience.map((item, i) => (
              <div className="resume-entry" key={i}>
                <div className="resume-entry-head"><strong>{item.role || 'Role'}</strong><span>{item.period}</span></div>
                <p className="resume-org">{item.company || 'Company'}</p>
                {item.details && <p>{item.details}</p>}
              </div>
            )) : <p className="muted">Add experience in your profile.</p>}
          </section>
          <section className="resume-section">
            <h3>Education</h3>
            {candidateProfile.education.length ? candidateProfile.education.map((item, i) => (
              <div className="resume-entry" key={i}>
                <div className="resume-entry-head"><strong>{item.degree || 'Degree / course'}</strong><span>{item.period}</span></div>
                <p className="resume-org">{item.school || 'School'}</p>
              </div>
            )) : <p className="muted">Add education in your profile.</p>}
          </section>
        </div>
        <Link to="/career/profile" className="inline-link mt-3">Edit profile content <ArrowLeft size={14} /></Link>
      </div>
    </div></section>
  );
}
