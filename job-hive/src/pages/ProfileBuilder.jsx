import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRound, ArrowLeft, Plus, Trash2, Save, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { profileCompletion } from '../utils/career.js';

const toList = (items) => (items || []).join(', ');
const fromList = (value) => value.split(',').map(v => v.trim()).filter(Boolean);
const blankExperience = { role: '', company: '', period: '', details: '' };
const blankEducation = { degree: '', school: '', period: '' };

export default function ProfileBuilder() {
  const { candidateProfile, updateCandidateProfile, resetCandidateProfile, user } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState(candidateProfile);
  const [skills, setSkills] = useState(toList(candidateProfile.skills));
  const [roles, setRoles] = useState(toList(candidateProfile.desiredRoles));

  useEffect(() => {
    setForm(p => ({ ...p, fullName: p.fullName || user?.name || '', email: p.email || user?.email || '' }));
  }, [user?.name, user?.email]);

  const set = (key, value) => setForm(p => ({ ...p, [key]: value }));
  const updateItem = (key, index, field, value) => {
    setForm(p => ({ ...p, [key]: p[key].map((item, i) => i === index ? { ...item, [field]: value } : item) }));
  };
  const addItem = (key, template) => setForm(p => ({ ...p, [key]: [...p[key], { ...template }] }));
  const removeItem = (key, index) => setForm(p => ({ ...p, [key]: p[key].filter((_, i) => i !== index) }));

  const submit = (e) => {
    e.preventDefault();
    updateCandidateProfile({ ...form, skills: fromList(skills), desiredRoles: fromList(roles), salaryTarget: Number(form.salaryTarget) || 0 });
    nav('/career/resume');
  };

  return (
    <section className="section"><div className="container post-job-layout">
      <div>
        <Link to="/career" className="inline-link mb-3"><ArrowLeft size={15} /> Back to career toolkit</Link>
        <p className="eyebrow"><UserRound size={14} /> Profile builder</p>
        <h1 className="detail-title">Tell employers who <span className="text-accent">you are.</span></h1>
        <p className="hero-copy">This profile powers your match scores and resume. Everything stays in this browser.</p>
        <div className="completion-card">
          <div className="panel-head"><h3>Profile strength</h3><strong>{profileCompletion(form)}%</strong></div>
          <div className="career-progress"><span style={{ width: `${profileCompletion(form)}%` }} /></div>
          <p className="muted small-copy">Add a headline, summary, three skills, experience, education, and contact details to reach 100%.</p>
        </div>
        <button className="inline-link mt-3" onClick={() => { resetCandidateProfile(); setForm({ fullName: '', headline: '', summary: '', location: '', email: '', phone: '', website: '', skills: [], desiredRoles: [], experience: [], education: [], salaryTarget: 0, remoteOnly: false, desiredLocation: '' }); setSkills(''); setRoles(''); }}><RotateCcw size={14} /> Reset profile</button>
      </div>

      <form className="detail-card apply-form" onSubmit={submit}>
        <div className="form-row">
          <label><span>Full name</span><input value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="Your name" /></label>
          <label><span>Email</span><input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" /></label>
        </div>
        <label><span>Headline</span><input value={form.headline} onChange={e => set('headline', e.target.value)} placeholder="Frontend Engineer · React & UI Systems" /></label>
        <label><span>Summary</span><textarea rows="4" value={form.summary} onChange={e => set('summary', e.target.value)} placeholder="A short story about your experience and strengths." /></label>
        <div className="form-row">
          <label><span>Location</span><input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Lagos, Nigeria" /></label>
          <label><span>Phone</span><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+234 ..." /></label>
        </div>
        <label><span>Website / portfolio</span><input value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://yourportfolio.com" /></label>
        <label><span>Skills (comma separated)</span><input value={skills} onChange={e => setSkills(e.target.value)} placeholder="React, JavaScript, Figma, Communication" /></label>
        <label><span>Target roles (comma separated)</span><input value={roles} onChange={e => setRoles(e.target.value)} placeholder="Frontend Developer, Product Engineer" /></label>
        <div className="form-row">
          <label><span>Desired location</span><input value={form.desiredLocation} onChange={e => set('desiredLocation', e.target.value)} placeholder="Remote, Africa" /></label>
          <label><span>Minimum salary (monthly USD)</span><input type="number" min="0" value={form.salaryTarget} onChange={e => set('salaryTarget', e.target.value)} placeholder="2500" /></label>
        </div>
        <label className="filter-toggle"><input type="checkbox" checked={form.remoteOnly} onChange={e => set('remoteOnly', e.target.checked)} /><span>Prefer remote roles</span></label>

        <div className="repeat-section">
          <div className="panel-head"><h3>Experience</h3><button type="button" className="inline-link" onClick={() => addItem('experience', blankExperience)}><Plus size={14} /> Add</button></div>
          {form.experience.length ? form.experience.map((item, index) => (
            <div className="repeat-item" key={index}>
              <div className="form-row">
                <label><span>Role</span><input value={item.role} onChange={e => updateItem('experience', index, 'role', e.target.value)} /></label>
                <label><span>Company</span><input value={item.company} onChange={e => updateItem('experience', index, 'company', e.target.value)} /></label>
              </div>
              <label><span>Period</span><input value={item.period} onChange={e => updateItem('experience', index, 'period', e.target.value)} placeholder="2022 - Present" /></label>
              <label><span>Details</span><textarea rows="2" value={item.details} onChange={e => updateItem('experience', index, 'details', e.target.value)} /></label>
              <button type="button" className="clear-btn" onClick={() => removeItem('experience', index)}><Trash2 size={14} /> Remove</button>
            </div>
          )) : <p className="muted small-copy">Add roles you have held to strengthen your resume.</p>}
        </div>

        <div className="repeat-section">
          <div className="panel-head"><h3>Education</h3><button type="button" className="inline-link" onClick={() => addItem('education', blankEducation)}><Plus size={14} /> Add</button></div>
          {form.education.length ? form.education.map((item, index) => (
            <div className="repeat-item" key={index}>
              <div className="form-row">
                <label><span>Degree / course</span><input value={item.degree} onChange={e => updateItem('education', index, 'degree', e.target.value)} /></label>
                <label><span>School</span><input value={item.school} onChange={e => updateItem('education', index, 'school', e.target.value)} /></label>
              </div>
              <label><span>Period</span><input value={item.period} onChange={e => updateItem('education', index, 'period', e.target.value)} placeholder="2018 - 2022" /></label>
              <button type="button" className="clear-btn" onClick={() => removeItem('education', index)}><Trash2 size={14} /> Remove</button>
            </div>
          )) : <p className="muted small-copy">Add your degree, bootcamp, or certification.</p>}
        </div>

        <button className="btn btn-hive w-100 justify-content-center" type="submit"><Save size={16} /> Save profile</button>
      </form>
    </div></section>
  );
}
