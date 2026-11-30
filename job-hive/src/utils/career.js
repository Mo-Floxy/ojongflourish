const norm = (v) => String(v || '').toLowerCase().trim();
const includes = (text, value) => norm(text).includes(norm(value));

export const INTERVIEW_TASKS = [
  { id: 'research', label: 'Research the company and recent news' },
  { id: 'map', label: 'Map your skills to the job description' },
  { id: 'star', label: 'Prepare three STAR stories' },
  { id: 'practice', label: 'Practice common interview questions' },
  { id: 'questions', label: 'Write questions to ask the interviewer' },
  { id: 'followup', label: 'Draft a follow-up message' },
];

export const INTERVIEW_QUESTIONS = [
  'Tell me about yourself and why this role interests you.',
  'Walk me through a project you are proud of and your specific contribution.',
  'Describe a difficult problem you solved with limited information.',
  'How do you prioritize competing deadlines?',
  'What feedback have you received that helped you grow?',
  'Why do you want to join our team?',
];

export function profileCompletion(profile) {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.fullName),
    Boolean(profile.headline),
    Boolean(profile.summary),
    (profile.skills || []).length >= 3,
    (profile.experience || []).length > 0,
    (profile.education || []).length > 0,
    Boolean(profile.location),
    Boolean(profile.email),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function matchScore(job, profile) {
  if (!job || !profile) return 0;
  const hasProfile = Boolean(profile.headline || profile.summary || (profile.skills || []).length || (profile.desiredRoles || []).length);
  if (!hasProfile) return 0;

  let score = 35;
  const hay = [job.title, job.category, job.level, job.description, ...(job.tags || [])].map(norm).join(' ');
  const hits = (profile.skills || []).filter(skill => skill && hay.includes(norm(skill))).length;
  score += Math.min(30, hits * 8);

  const targetRoles = [profile.headline, ...(profile.desiredRoles || [])].filter(Boolean);
  if (targetRoles.some(role => includes(job.title, role) || includes(role, job.title) || includes(job.category, role))) score += 15;
  if ((profile.desiredRoles || []).some(role => includes(job.title, role))) score += 5;
  if (profile.remoteOnly && job.remote) score += 8;
  if (profile.desiredLocation && includes(job.location, profile.desiredLocation)) score += 7;
  if (profile.location && includes(job.location, profile.location)) score += 5;
  if ((profile.skills || []).some(skill => includes(job.level, skill))) score += 5;
  if (profile.salaryTarget && job.salaryMax >= profile.salaryTarget) score += 5;

  return Math.max(35, Math.min(99, score));
}

export function matchLabel(score) {
  if (score >= 80) return 'Strong match';
  if (score >= 60) return 'Good match';
  if (score > 0) return 'Partial match';
  return 'Add profile';
}

export function resumeText(profile) {
  if (!profile) return '';
  const lines = [
    profile.fullName,
    profile.headline,
    [profile.location, profile.email, profile.phone, profile.website].filter(Boolean).join(' · '),
    '',
    'SUMMARY',
    profile.summary || '',
    '',
    'SKILLS',
    (profile.skills || []).join(' · '),
    '',
    'EXPERIENCE',
    ...(profile.experience || []).flatMap(item => [`${item.role} — ${item.company} (${item.period})`, item.details || '']),
    '',
    'EDUCATION',
    ...(profile.education || []).map(item => `${item.degree} — ${item.school} (${item.period})`),
  ];
  return lines.filter((line, i) => line !== '' || lines[i - 1] !== '').join('\n');
}
