import { Building2, Briefcase, Users, BadgeCheck } from 'lucide-react';

export default function Stats({ jobs }) {
  const companies = new Set(jobs.map(j => j.company)).size;
  const remote = jobs.filter(j => j.remote).length;
  const items = [
    { icon: Briefcase, value: `${jobs.length * 120}+`, label: 'Live job listings' },
    { icon: Building2, value: `${companies * 18}+`, label: 'Hiring companies' },
    { icon: Users, value: '12k+', label: 'Candidates placed' },
    { icon: BadgeCheck, value: `${remote * 10}+`, label: 'Remote-friendly roles' },
  ];
  return (
    <section className="stats-strip" aria-label="Platform statistics">
      <div className="container stats-grid">
        {items.map(({ icon: Icon, value, label }) => (
          <div className="stat" key={label}>
            <span className="stat-icon"><Icon size={18} /></span>
            <div><p className="stat-value">{value}</p><p className="stat-label">{label}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
