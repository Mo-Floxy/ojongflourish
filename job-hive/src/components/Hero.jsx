import { Search, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Hero({ query, setQuery, location, setLocation, locations, onSearch }) {
  return (
    <section className="hero" id="top">
      <div className="hero-glow hero-glow-a" aria-hidden="true" />
      <div className="hero-glow hero-glow-b" aria-hidden="true" />
      <div className="container hero-grid">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <p className="eyebrow"><Sparkles size={14} /> The smarter job marketplace</p>
          <h1>Find work that <span className="text-accent">fits your life.</span></h1>
          <p className="hero-copy">JobHive connects talent with teams hiring now. Discover curated roles, save opportunities, and apply with confidence - all in one place.</p>
          <form className="search-panel" role="search" onSubmit={(e) => { e.preventDefault(); onSearch(); }}>
            <label className="search-field">
              <Search size={18} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Job title, skill, or company" aria-label="Search jobs" />
            </label>
            <label className="search-field">
              <MapPin size={18} />
              <select value={location} onChange={e => setLocation(e.target.value)} aria-label="Filter by location">
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <button type="submit" className="btn btn-hive">Search jobs <ArrowRight size={16} /></button>
          </form>
          <div className="hero-trust">
            <div className="avatar-stack" aria-hidden="true"><span>AF</span><span>KM</span><span>JO</span><span>+</span></div>
            <p><strong>12k+ professionals</strong> found their next role through JobHive.</p>
          </div>
        </motion.div>
        <motion.div className="hero-visual" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1 }}>
          <div className="visual-card main">
            <div className="visual-head">
              <div><p className="visual-label">Recommended for you</p><h3>Frontend Developer</h3></div>
              <span className="badge-soft">Remote</span>
            </div>
            <p className="visual-company">NovaLabs · Lagos, Nigeria</p>
            <div className="visual-tags"><span>React</span><span>TypeScript</span><span>UI</span></div>
            <div className="visual-foot"><span className="salary">$2,200 - $3,200/mo</span><span className="btn btn-hive btn-sm">Apply</span></div>
          </div>
          <div className="visual-card float float-a">
            <p className="float-num">94%</p><p>Profile match</p>
          </div>
          <div className="visual-card float float-b">
            <p className="float-num">48</p><p>New jobs today</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
