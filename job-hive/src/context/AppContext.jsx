import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { JOBS } from '../data/jobs.js';

const KEY = 'jobhive_state_v2';
const Ctx = createContext(null);
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };

export function AppProvider({ children }) {
  const init = read();
  const [saved, setSaved] = useState(init.saved || []);
  const [applications, setApplications] = useState(init.applications || []);
  const [alerts, setAlerts] = useState(init.alerts || []);
  const [user, setUser] = useState(init.user || null);
  const [recent, setRecent] = useState(init.recent || []);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ saved, applications, alerts, user, recent })); }, [saved, applications, alerts, user, recent]);

  const toggleSave = (id) => setSaved(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const applyToJob = (payload) => setApplications(p => [{ id: `app_${Date.now()}`, status: 'Submitted', date: new Date().toISOString(), ...payload }, ...p.filter(a => a.jobId !== payload.jobId)]);
  const addAlert = (alert) => setAlerts(p => [{ id: `al_${Date.now()}`, createdAt: new Date().toISOString(), ...alert }, ...p]);
  const removeAlert = (id) => setAlerts(p => p.filter(a => a.id !== id));
  const login = (email) => setUser({ name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email });
  const logout = () => setUser(null);
  const markRecent = (id) => setRecent(p => [id, ...p.filter(x => x !== id)].slice(0, 6));

  const value = useMemo(() => ({ jobs: JOBS, saved, applications, alerts, user, recent, toggleSave, applyToJob, addAlert, removeAlert, login, logout, markRecent }), [saved, applications, alerts, user, recent]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useApp = () => useContext(Ctx);
