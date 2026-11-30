import { Building2, ArrowUpRight } from 'lucide-react';
import { COMPANIES } from '../data/jobs.js';

export default function CompanySpotlight() {
  return (
    <section className="section section-alt" id="companies">
      <div className="container company-layout">
        <div>
          <p className="eyebrow"><Building2 size={14} /> Companies hiring</p>
          <h2>Teams people <span className="text-accent">want to join.</span></h2>
          <p className="section-copy">From early-stage startups to established teams, JobHive highlights companies building great products and healthy workplaces.</p>
          <div className="how" id="how">
            {[
              ['Create your profile', 'Tell us your skills, goals, and the kind of work you want.'],
              ['Discover the right roles', 'Smart filters and curated listings surface relevant opportunities.'],
              ['Apply with confidence', 'Track saved roles and send applications without the clutter.'],
            ].map(([title, copy], i) => (
              <div className="how-step" key={title}>
                <span className="how-num">0{i + 1}</span>
                <div><h3>{title}</h3><p>{copy}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="company-grid">
          {COMPANIES.map(c => (
            <article className="company-card" key={c.name}>
              <div className="company-card-top">
                <span className="company-logo lg" aria-hidden="true">{c.name.split(' ').map(w => w[0]).join('').slice(0,2)}</span>
                <span className="openings">{c.openings} open roles</span>
              </div>
              <h3>{c.name}</h3>
              <p>{c.role}</p>
              <a href="#jobs" className="inline-link">View jobs <ArrowUpRight size={14} /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
