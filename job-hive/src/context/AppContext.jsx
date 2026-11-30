import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { JOBS } from '../data/jobs.js';

const KEY = 'jobhive_state_v3';
const Ctx = createContext(null);
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const initials = (name) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'CO';

const blankProfile = {
  fullName: '', headline: '', summary: '', location: '', email: '', phone: '', website: '',
  skills: [], desiredRoles: [], experience: [], education: [],
  salaryTarget: 0, remoteOnly: false, desiredLocation: '',
};

export function AppProvider({ children }) {
  const init = read();
  const [saved, setSaved] = useState(init.saved || []);
  const [applications, setApplications] = useState(init.applications || []);
  const [alerts, setAlerts] = useState(init.alerts || []);
  const [user, setUser] = useState(init.user || null);
  const [recent, setRecent] = useState(init.recent || []);
  const [employer, setEmployer] = useState(init.employer || null);
  const [postedJobs, setPostedJobs] = useState(init.postedJobs || []);
  const [companyProfile, setCompanyProfile] = useState(init.companyProfile || {
    name: 'Your Company', industry: 'Technology', location: 'Remote, Africa', about: 'Tell candidates what your team is building and why it matters.', website: '', logo: 'YC',
  });
  const [candidateNotes, setCandidateNotes] = useState(init.candidateNotes || {});
  const [candidateProfile, setCandidateProfile] = useState({ ...blankProfile, ...(init.candidateProfile || {}) });
  const [interviewTasks, setInterviewTasks] = useState(init.interviewTasks || {});
  const [interviewNotes, setInterviewNotes] = useState(init.interviewNotes || {});

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({
      saved, applications, alerts, user, recent, employer, postedJobs,
      companyProfile, candidateNotes, candidateProfile, interviewTasks, interviewNotes,
    }));
  }, [saved, applications, alerts, user, recent, employer, postedJobs, candidateProfile, candidateNotes, interviewTasks, interviewNotes]);

  const allJobs = useMemo(() => [...postedJobs, ...JOBS], [postedJobs]);

  const toggleSave = (id) => setSaved(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const applyToJob = (payload) => setApplications(p => [{ id: `app_${Date.now()}`, status: 'Submitted', date: new Date().toISOString(), ...payload }, ...p.filter(a => a.jobId !== payload.jobId)]);
  const addAlert = (alert) => setAlerts(p => [{ id: `al_${Date.now()}`, createdAt: new Date().toISOString(), ...alert }, ...p]);
  const removeAlert = (id) => setAlerts(p => p.filter(a => a.id !== id));
  const login = (email) => setUser({ name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email });
  const logout = () => setUser(null);
  const markRecent = (id) => setRecent(p => [id, ...p.filter(x => x !== id)].slice(0, 6));

  const loginEmployer = (email, companyName) => {
    const name = companyName || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    setEmployer({ name, email, logo: initials(name) });
    setCompanyProfile(p => ({ ...p, name, logo: initials(name) }));
  };
  const logoutEmployer = () => setEmployer(null);
  const updateCompanyProfile = (patch) => setCompanyProfile(p => ({ ...p, ...patch, logo: patch.name ? initials(patch.name) : p.logo }));
  const addPostedJob = (job) => setPostedJobs(p => [{ ...job, id: job.id || `post_${Date.now()}`, posted: 'Just now', postedDays: 0, featured: false }, ...p]);
  const updatePostedJob = (id, patch) => setPostedJobs(p => p.map(j => j.id === id ? { ...j, ...patch } : j));
  const deletePostedJob = (id) => { setPostedJobs(p => p.filter(j => j.id !== id)); setSaved(p => p.filter(x => x !== id)); };
  const updateApplicationStatus = (id, status) => setApplications(p => p.map(a => a.id === id ? { ...a, status } : a));
  const setApplicationNote = (id, note) => setCandidateNotes(p => ({ ...p, [id]: note }));

  const updateCandidateProfile = (patch) => setCandidateProfile(p => ({ ...p, ...patch }));
  const resetCandidateProfile = () => setCandidateProfile({ ...blankProfile });
  const toggleInterviewTask = (id) => setInterviewTasks(p => ({ ...p, [id]: !p[id] }));
  const setInterviewNote = (jobId, note) => setInterviewNotes(p => ({ ...p, [jobId]: note }));

  const value = useMemo(() => ({
    jobs: allJobs, saved, applications, alerts, user, recent, employer, postedJobs,
    companyProfile, candidateNotes, candidateProfile, interviewTasks, interviewNotes,
    toggleSave, applyToJob, addAlert, removeAlert, login, logout, markRecent,
    loginEmployer, logoutEmployer, updateCompanyProfile, addPostedJob, updatePostedJob,
    deletePostedJob, updateApplicationStatus, setApplicationNote,
    updateCandidateProfile, resetCandidateProfile, toggleInterviewTask, setInterviewNote,
  }), [
    allJobs, saved, applications, alerts, user, recent, employer, postedJobs,
    companyProfile, candidateNotes, candidateProfile, interviewTasks, interviewNotes,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
