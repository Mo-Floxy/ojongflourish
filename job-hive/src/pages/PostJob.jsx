import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BriefcaseBusiness, ArrowLeft, Save } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const blank = { title: '', company: '', location: 'Remote, Africa', remote: true, type: 'Full-time', level: 'Mid-level', category: 'Engineering', salary: '', tags: '', description: '' };

export default function PostJob() {
  const { companyProfile, postedJobs, addPostedJob, updatePostedJob, employer } = useApp();
  const [sp] = useSearchParams();
  const editId = sp.get('edit');
  const editing = postedJobs.find(j => j.id === editId);
  const nav = useNavigate();
  const [form, setForm] = useState(editing ? { ...editing, tags: editing.tags.join(', ') } : { ...blank, company: companyProfile.name });

  useEffect(() => { if (!employer) nav('/employer/auth'); }, [employer, nav]);
  useEffect(() => { if (editing) setForm({ ...editing, tags: editing.tags.join(', ') }); }, [editId]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    const salaryNumber = Number(String(form.salary).replace(/[^0-9]/g, '')) || 0;
    const payload = {
      ...form,
      logo: companyProfile.logo,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      salaryMin: salaryNumber,
      salaryMax: salaryNumber,
      responsibilities: ['Collaborate with the team', 'Deliver high-quality work', 'Share progress and feedback'],
      requirements: ['Relevant experience', 'Strong communication', 'Problem-solving mindset'],
      benefits: ['Flexible work', 'Growth budget', 'Supportive team'],
    };
    if (editing) updatePostedJob(editing.id, payload); else addPostedJob(payload);
    nav('/employer');
  };

  return (
    <section className="section"><div className="container post-job-layout">
      <div>
        <Link to="/employer" className="inline-link mb-3"><ArrowLeft size={15} /> Back to workspace</Link>
        <p className="eyebrow"><BriefcaseBusiness size={14} /> {editing ? 'Edit role' : 'Create a role'}</p>
        <h1 className="detail-title">{editing ? 'Update your listing.' : 'Post a new job.'}</h1>
        <p className="hero-copy">Your role will appear in the public JobHive listings immediately and can be managed from your workspace.</p>
      </div>
      <form className="detail-card apply-form" onSubmit={submit}>
        <label><span>Job title</span><input required value={form.title} onChange={e => set('title', e.target.value)} placeholder="Senior Product Designer" /></label>
        <label><span>Company</span><input required value={form.company} onChange={e => set('company', e.target.value)} /></label>
        <div className="form-row">
          <label><span>Category</span><select value={form.category} onChange={e => set('category', e.target.value)}>{['Engineering','Design','Data','Marketing','Product','Operations'].map(v => <option key={v}>{v}</option>)}</select></label>
          <label><span>Type</span><select value={form.type} onChange={e => set('type', e.target.value)}>{['Full-time','Contract','Part-time','Internship'].map(v => <option key={v}>{v}</option>)}</select></label>
        </div>
        <div className="form-row">
          <label><span>Level</span><select value={form.level} onChange={e => set('level', e.target.value)}>{['Entry','Junior','Mid-level','Senior'].map(v => <option key={v}>{v}</option>)}</select></label>
          <label><span>Salary</span><input required value={form.salary} onChange={e => set('salary', e.target.value)} placeholder="$2,500 - $3,500/mo" /></label>
        </div>
        <label><span>Location</span><input required value={form.location} onChange={e => set('location', e.target.value)} /></label>
        <label className="filter-toggle"><input type="checkbox" checked={form.remote} onChange={e => set('remote', e.target.checked)} /><span>Remote-friendly role</span></label>
        <label><span>Tags (comma separated)</span><input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="React, TypeScript, UI" /></label>
        <label><span>Description</span><textarea rows="5" required value={form.description} onChange={e => set('description', e.target.value)} placeholder="What will this person do?" /></label>
        <button className="btn btn-hive w-100 justify-content-center" type="submit"><Save size={16} /> {editing ? 'Save changes' : 'Publish role'}</button>
      </form>
      </div>
    </section>
  );
}
