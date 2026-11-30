import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft, Save } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function CompanyProfile() {
  const { companyProfile, updateCompanyProfile, employer } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState(companyProfile);
  useEffect(() => { if (!employer) nav('/employer/auth'); }, [employer, nav]);
  useEffect(() => { setForm(companyProfile); }, [companyProfile]);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <section className="section"><div className="container post-job-layout">
      <div>
        <Link to="/employer" className="inline-link mb-3"><ArrowLeft size={15} /> Back to workspace</Link>
        <p className="eyebrow"><Building2 size={14} /> Company profile</p>
        <h1 className="detail-title">Shape your <span className="text-accent">employer brand.</span></h1>
        <p className="hero-copy">Your company details appear on employer pages and new job listings.</p>
      </div>
      <form className="detail-card apply-form" onSubmit={e => { e.preventDefault(); updateCompanyProfile(form); nav('/employer'); }}>
        <label><span>Company name</span><input required value={form.name} onChange={e => set('name', e.target.value)} /></label>
        <label><span>Industry</span><input value={form.industry} onChange={e => set('industry', e.target.value)} /></label>
        <label><span>Location</span><input value={form.location} onChange={e => set('location', e.target.value)} /></label>
        <label><span>Website</span><input value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://company.com" /></label>
        <label><span>About</span><textarea rows="6" value={form.about} onChange={e => set('about', e.target.value)} /></label>
        <button className="btn btn-hive w-100 justify-content-center" type="submit"><Save size={16} /> Save profile</button>
      </form>
      </div>
    </section>
  );
}
