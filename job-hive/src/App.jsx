import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetails from './pages/JobDetails.jsx';
import Companies from './pages/Companies.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Auth from './pages/Auth.jsx';
import Employer from './pages/Employer.jsx';
import EmployerAuth from './pages/EmployerAuth.jsx';
import PostJob from './pages/PostJob.jsx';
import Applicants from './pages/Applicants.jsx';
import CompanyProfile from './pages/CompanyProfile.jsx';
import Career from './pages/Career.jsx';
import ProfileBuilder from './pages/ProfileBuilder.jsx';
import ResumeBuilder from './pages/ResumeBuilder.jsx';
import InterviewPrep from './pages/InterviewPrep.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <ScrollTop />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/employer" element={<Employer />} />
          <Route path="/employer/auth" element={<EmployerAuth />} />
          <Route path="/employer/post" element={<PostJob />} />
          <Route path="/employer/applicants" element={<Applicants />} />
          <Route path="/employer/profile" element={<CompanyProfile />} />
          <Route path="/career" element={<Career />} />
          <Route path="/career/profile" element={<ProfileBuilder />} />
          <Route path="/career/resume" element={<ResumeBuilder />} />
          <Route path="/career/interview" element={<InterviewPrep />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
