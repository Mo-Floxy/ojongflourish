import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, BellPlus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';
import { matchScore } from '../utils/career.js';

export default function Jobs() {
  const { jobs, saved, addAlert, candidateProfile } = useApp();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');
  const [location, setLocation] = useState(sp.get('location') || 'All locations');
  const [category, setCategory] = useState(sp.get('category') || 'All');
  const [type, setType] = useState(sp.get('type') || 'All');
  const [level, setLevel] = useState(sp.get('level') || 'All');
  const [remoteOnly, setRemoteOnly] = useState(sp.get('remote') === '1');
  const [savedOnly, setSavedOnly] = useState(sp.get('saved') === '1');
  const [sort, setSort] = useState(sp.get('sort') || 'recent');
  const [minSalary, setMinSalary] = useState(Number(sp.get('minSalary') || 0));
  const [alertMsg, setAlertMsg] = useState('');

  useEffect(() => {
    const next = new URLSearchParams();
    if (q) next.set('q', q); if (location !== 'All locations') next.set('location', location);
    if (category !== 'All') next.set('category', category); if (type !== 'All') next.set('type', type);
    if (level !== 'All') next.set('level', level); if (remoteOnly) next.set('remote', '1');
    if (savedOnly) next.set('saved', '1'); if (sort !== 'recent') next.set('sort', sort);
    if (minSalary > 0) next.set('minSalary', String(minSalary));
    setSp(next, { replace: true });
  }, [q, location, category, type, level, remoteOnly, savedOnly, sort, minSalary, setSp]);

  const locations = useMemo(() => ['All locations', ...new Set(jobs.map(j => j.location))], [jobs]);
  const categories = useMemo(() => ['All', ...new Set(jobs.map(j => j.category))], [jobs]);
  const types = useMemo(() => ['All', ...new Set(jobs.map(j => j.type))], [jobs]);
  const levels = useMemo(() => ['All', ...new Set(jobs.map(j => j.level))], [jobs]);

  const filtered = useMemo(() => {
    let list = jobs.filter(j => {
      if (savedOnly && !saved.includes(j.id)) return false;
      if (location !== 'All locations' && j.location !== location) return false;
      if (category !== 'All' && j.category !== category) return false;
      if (type !== 'All' && j.type !== type) return false;
      if (level !== 'All' && j.level !== level) return false;
      if (remoteOnly && !j.remote) return false;
      if (minSalary > 0 && j.salaryMax < minSalary) return false;
      const hay = [j.title,j.company,j.location,j.category,j.level,...j.tags].join(' ').toLowerCase();
      return !q.trim() || hay.includes(q.toLowerCase());
    });
    if (sort === 'match') list.sort((a,b)=>matchScore(b,candidateProfile)-matchScore(a,candidateProfile) || a.postedDays-b.postedDays);
    else if (sort === 'salary') list.sort((a,b)=>b.salaryMax-a.salaryMax);
    else if (sort === 'company') list.sort((a,b)=>a.company.localeCompare(b.company));
    else list.sort((a,b)=>a.postedDays-b.postedDays);
    return list;
  }, [jobs, saved, savedOnly, location, category, type, level, remoteOnly, minSalary, q, sort, candidateProfile]);

  const clear = () => { setQ(''); setLocation('All locations'); setCategory('All'); setType('All'); setLevel('All'); setRemoteOnly(false); setSavedOnly(false); setSort('recent'); setMinSalary(0); };
  const createAlert = () => { addAlert({ q, location, category, type, level, remoteOnly, minSalary }); setAlertMsg('Alert saved to your dashboard.'); setTimeout(()=>setAlertMsg(''), 2500); };
  const hasFilters = q || location!=='All locations' || category!=='All' || type!=='All' || level!=='All' || remoteOnly || savedOnly || minSalary>0 || sort!=='recent';

  return (
    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow"><SlidersHorizontal size={14}/> Explore opportunities</p><h2>Find your next <span className="text-accent">role.</span></h2><p className="section-copy">Search, filter, save, and set alerts. Every filter updates the URL so you can share or revisit the view.</p></div><div className="result-count"><strong>{filtered.length}</strong> of {jobs.length} roles</div></div>
      <div className="filters-bar">
        <label className="filter filter-wide"><span>Search</span><div className="input-with-icon"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Title, company, skill" /></div></label>
        <label className="filter"><span>Location</span><select value={location} onChange={e=>setLocation(e.target.value)}>{locations.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter"><span>Category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter"><span>Type</span><select value={type} onChange={e=>setType(e.target.value)}>{types.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter"><span>Level</span><select value={level} onChange={e=>setLevel(e.target.value)}>{levels.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter"><span>Min salary</span><select value={minSalary} onChange={e=>setMinSalary(Number(e.target.value))}>{[0,1000,2000,3000,4000].map(v=><option key={v} value={v}>{v===0?'Any':`$${v.toLocaleString()}+/mo`}</option>)}</select></label>
        <label className="filter"><span>Sort</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Most recent</option><option value="match">Best match</option><option value="salary">Highest salary</option><option value="company">Company</option></select></label>
        <label className="filter-toggle"><input type="checkbox" checked={remoteOnly} onChange={e=>setRemoteOnly(e.target.checked)}/> <span>Remote only</span></label>
        <label className="filter-toggle"><input type="checkbox" checked={savedOnly} onChange={e=>setSavedOnly(e.target.checked)}/> <span>Saved only</span></label>
        <button className="clear-btn" onClick={createAlert}><BellPlus size={14}/> Save alert</button>
        {hasFilters && <button className="clear-btn" onClick={clear}><X size={14}/> Clear</button>}
      </div>
      {alertMsg && <div className="notice">{alertMsg}</div>}
      {filtered.length ? <div className="jobs-grid">{filtered.map((job,i)=><JobCard key={job.id} job={job} index={i} />)}</div> : <div className="empty-state"><h3>No jobs match your filters</h3><p>Try broadening your search or clear filters to see more opportunities.</p><button className="btn btn-hive" onClick={clear}>Clear filters</button></div>}
    </div></section>
  );
}
