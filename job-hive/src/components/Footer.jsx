import { BriefcaseBusiness, Github, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand footer-brand" to="/"><span className="brand-mark"><BriefcaseBusiness size={18} /></span><span>Job<span className="brand-accent">Hive</span></span></Link>
          <p className="footer-copy">A modern job marketplace helping people find meaningful work and helping teams hire great talent.</p>
          <div className="socials">
            <a href="https://github.com/Mo-Floxy" aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={18} /></a>
            <a href="https://www.linkedin.com" aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={18} /></a>
            <a href="https://x.com" aria-label="Twitter" target="_blank" rel="noreferrer"><Twitter size={18} /></a>
          </div>
        </div>
        <div className="footer-col"><h4>Candidates</h4><Link to="/jobs">Browse jobs</Link><Link to="/jobs?saved=1">Saved jobs</Link><Link to="/dashboard">Dashboard</Link><Link to="/career">Career tools</Link></div>
        <div className="footer-col"><h4>Companies</h4><Link to="/companies">Companies</Link><Link to="/jobs">Open roles</Link><Link to="/auth">Sign in</Link></div>
        <div className="footer-col"><h4>Project</h4><p>Designed & built by Ojong Flourish.</p><p className="footer-small">Portfolio demo with local persistence.</p></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} JobHive. All rights reserved.</span><span>Built with React + Vite.</span></div>
    </footer>
  );
}
