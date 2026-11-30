import { MapPin, Clock, Bookmark, BookmarkCheck, ArrowUpRight, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'framer-motion';

function JobCard({ job, saved, onSave, onApply, index }) {
  return (
    <motion.article
      className={`job-card ${job.featured ? 'is-featured' : ''}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2) }}
    >
      <div className="job-card-top">
        <div className="job-company">
          <span className="company-logo" aria-hidden="true">{job.logo}</span>
          <div>
            <p className="company-name">{job.company}</p>
            <p className="job-meta"><MapPin size={14} /> {job.location}</p>
          </div>
        </div>
        <button className={`icon-btn ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Unsave ${job.title}` : `Save ${job.title}`} aria-pressed={saved} onClick={onSave}>
          {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>
      <h3 className="job-title">{job.title}</h3>
      <p className="job-desc">{job.description}</p>
      <div className="tag-row">
        <span className="tag">{job.type}</span>
        <span className="tag">{job.level}</span>
        {job.remote && <span className="tag tag-remote">Remote</span>}
        {job.tags.slice(0, 2).map(t => <span className="tag tag-muted" key={t}>{t}</span>)}
      </div>
      <div className="job-card-foot">
        <div>
          <p className="job-salary">{job.salary}</p>
          <p className="job-posted"><Clock size={14} /> {job.posted}</p>
        </div>
        <button className="btn btn-hive btn-sm" onClick={onApply}>Apply <ArrowUpRight size={15} /></button>
      </div>
    </motion.article>
  );
}

export default function JobExplorer(props) {
  const { jobs, total, categories, types, levels, category, setCategory, type, setType, level, setLevel, remoteOnly, setRemoteOnly, showSaved, setShowSaved, saved, toggleSave, onApply, clearFilters } = props;
  const hasFilters = category !== 'All' || type !== 'All' || level !== 'All' || remoteOnly || showSaved;
  return (
    <section className="section" id="jobs">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow"><SlidersHorizontal size={14} /> Explore opportunities</p>
            <h2>Jobs built around <span className="text-accent">real growth.</span></h2>
            <p className="section-copy">Filter by role, level, and work style. Save roles you like and come back when you're ready.</p>
          </div>
          <div className="result-count"><strong>{jobs.length}</strong> of {total} roles</div>
        </div>

        <div className="filters-bar">
          <label className="filter"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <label className="filter"><span>Type</span><select value={type} onChange={e => setType(e.target.value)}>{types.map(t => <option key={t}>{t}</option>)}</select></label>
          <label className="filter"><span>Level</span><select value={level} onChange={e => setLevel(e.target.value)}>{levels.map(l => <option key={l}>{l}</option>)}</select></label>
          <label className="filter-toggle"><input type="checkbox" checked={remoteOnly} onChange={e => setRemoteOnly(e.target.checked)} /> <span>Remote only</span></label>
          <label className="filter-toggle"><input type="checkbox" checked={showSaved} onChange={e => setShowSaved(e.target.checked)} /> <span>Saved jobs</span></label>
          {hasFilters && <button className="clear-btn" onClick={clearFilters}><X size={14} /> Clear</button>}
        </div>

        {jobs.length ? (
          <div className="jobs-grid">
            {jobs.map((job, i) => (
              <JobCard key={job.id} job={job} index={i} saved={saved.includes(job.id)} onSave={() => toggleSave(job.id)} onApply={() => onApply(job)} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No jobs match your filters</h3>
            <p>Try broadening your search or clearing filters to see more opportunities.</p>
            <button className="btn btn-hive" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </div>
    </section>
  );
}
