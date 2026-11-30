import type {
  CareerFollowUpQuestion,
  ResumeData,
  ResumeSuggestion,
} from '../../src/types/pendulum';

/**
 * Converts the resume-making skill's JSON (see skills/resume-making/SKILL.md) into the app's
 * ResumeData / follow-up / suggestion shapes, and enforces the "no placeholders, no invented
 * contact data" rules server-side as a safety net on top of the prompt.
 */

const PLACEHOLDER_RE =
  /(example\.com|x{3,}|\bTBD\b|^add\s|^your\s|lorem ipsum|\[.*?\]|not (provided|specified|mentioned)|^n\/?a$|^none$|^unknown$)/i;
const EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function str(v: unknown, max = 300): string {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  const s = String(v).replace(/\s+/g, ' ').trim().slice(0, max);
  return PLACEHOLDER_RE.test(s) ? '' : s;
}

function strList(v: unknown, maxItems = 40, maxLen = 80): string[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of v) {
    const s = str(item, maxLen);
    const key = s.toLowerCase();
    if (s && !seen.has(key)) {
      seen.add(key);
      out.push(s);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

function arr(v: unknown): Obj[] {
  return Array.isArray(v) ? v.filter(isObj) : [];
}

function normalizePhone(v: unknown): string {
  const raw = str(v, 30);
  const digits = raw.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (/^[6-9]\d{9}$/.test(local)) return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  return digits.length >= 8 ? raw : '';
}

/** Skill returns [{ name, issuer, year }]; the app stores "Name — Issuer (Year)". Accepts strings too. */
function normalizeCertifications(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out = v
    .map((c) => {
      if (typeof c === 'string') return str(c, 140);
      if (!isObj(c)) return '';
      const name = str(c.name, 100);
      if (!name) return '';
      const issuer = str(c.issuer, 60);
      const year = str(c.year, 10);
      return `${name}${issuer ? ` — ${issuer}` : ''}${year ? ` (${year})` : ''}`;
    })
    .filter(Boolean);
  return Array.from(new Set(out)).slice(0, 8);
}

export interface JobMatch {
  jobTitle: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  tip: string;
}

export interface NormalizedResult {
  jobMatch: JobMatch | null;
  resume: ResumeData;
  followUpQuestions: CareerFollowUpQuestion[];
  suggestions: ResumeSuggestion[];
  missingFields: string[];
  extractedHighlights: {
    educationCount: number;
    skillsCount: number;
    experienceCount: number;
    projectsCount: number;
  };
}

const FOLLOW_UP_FIELDS = new Set(['contact', 'education', 'projects', 'experience', 'role']);

export function normalizeSkillOutput(raw: unknown): NormalizedResult {
  const root = isObj(raw) ? raw : {};
  const r = isObj(root.resume) ? root.resume : root;

  // Skills: the skill returns { technical, tools, soft }; accept a flat array too.
  const skills = isObj(r.skills)
    ? strList([
        ...(Array.isArray(r.skills.technical) ? r.skills.technical : []),
        ...(Array.isArray(r.skills.tools) ? r.skills.tools : []),
        ...(Array.isArray(r.skills.soft) ? r.skills.soft : []),
      ])
    : strList(r.skills);

  const education = arr(r.education)
    .map((e, i) => {
      const degree = str(e.degree, 120);
      const spec = str(e.specialization, 120);
      const score = str(e.score, 30);
      let degreeText = spec && degree && !degree.toLowerCase().includes(spec.toLowerCase())
        ? `${degree} in ${spec}`
        : degree || spec;
      if (score && degreeText) degreeText += ` (${/cgpa|%|gpa/i.test(score) ? score : `CGPA ${score}`})`;
      return {
        id: str(e.id, 40) || `edu-${i + 1}`,
        degree: degreeText,
        institution: str(e.institution, 160),
        year: str(e.endYear, 20) || str(e.year, 20),
      };
    })
    .filter((e) => e.degree || e.institution);

  const experience = arr(r.experience)
    .map((e, i) => ({
      id: str(e.id, 40) || `exp-${i + 1}`,
      role: str(e.role, 120),
      organization: str(e.organization, 120),
      duration: str(e.duration, 60),
      highlights: strList(e.highlights, 6, 300),
    }))
    .filter((e) => e.role || e.organization || e.highlights.length);

  const projects = arr(r.projects)
    .map((p, i) => {
      const description = str(p.description, 400);
      const contribution = str(p.contribution, 300);
      return {
        id: str(p.id, 40) || `proj-${i + 1}`,
        name: str(p.name, 120),
        techStack: Array.isArray(p.techStack) ? strList(p.techStack, 12).join(', ') : str(p.techStack, 200),
        description: [description, contribution].filter(Boolean).join(' '),
      };
    })
    .filter((p) => p.name || p.description);

  const emailRaw = str(r.email, 120).replace(/\s+/g, '').toLowerCase();
  const resume: ResumeData = {
    fullName: str(r.fullName, 80),
    targetRole: str(r.targetRole, 80),
    email: EMAIL_RE.test(emailRaw) ? emailRaw : '',
    phone: normalizePhone(r.phone),
    location: str(r.location, 80),
    summary: str(r.summary, 600),
    skills,
    education,
    experience,
    projects,
    certifications: normalizeCertifications(r.certifications),
    languages: strList(r.languages, 10, 30),
  };

  // Read-back confirmations first (name / phone / email / college / years / scores).
  // IDs must be unique per question: the AI often labels every read-back with the same field
  // ("contact"), and shared IDs made one answer box / Add button act on all cards at once.
  const confirmations: CareerFollowUpQuestion[] = arr(root.needsConfirmation)
    // A read-back needs a heard value; "What is your phone number?" is a question, not a confirmation.
    .filter((c) => str(c.heard, 120).length > 0)
    .slice(0, 3)
    .map((c, i) => {
      const fieldName = str(c.field, 40);
      const slug = fieldName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return {
        id: `confirm-${i + 1}${slug ? `-${slug}` : ''}`,
        field: (/educ|institut|college|degree|year|score|cgpa/i.test(fieldName) ? 'education' : 'contact') as CareerFollowUpQuestion['field'],
        question: str(c.question, 240) || `Please confirm: ${str(c.heard, 120)}`,
        placeholder: 'Type the correct value, or tap "Yes, correct"',
        answered: false,
        isConfirmation: true,
      };
    })
    .filter((q) => q.question);

  const followUps: CareerFollowUpQuestion[] = arr(root.followUpQuestions)
    .map((q, i) => {
      const field = str(q.field, 20).toLowerCase();
      return {
        id: str(q.id, 40) || `fq-${i + 1}`,
        field: (FOLLOW_UP_FIELDS.has(field) ? field : 'role') as CareerFollowUpQuestion['field'],
        question: str(q.question, 240),
        questionInInputLanguage: str(q.questionInInputLanguage, 240) || undefined,
        placeholder: str(q.example, 160) ? `e.g. ${str(q.example, 160)}` : 'Type or speak your answer',
        answered: false,
      };
    })
    .filter((q) => q.question);

  const suggestions: ResumeSuggestion[] = arr(root.suggestions)
    .slice(0, 4)
    .map((s, i) => ({
      id: str(s.id, 40) || `sug-${i + 1}`,
      title: str(s.title, 100),
      detail: str(s.detail, 300),
      priority: (s.priority === 'high' ? 'high' : 'medium') as ResumeSuggestion['priority'],
    }))
    .filter((s) => s.title);

  // Job match (only when a job description was sent). Matched skills must exist on the resume.
  let jobMatch: JobMatch | null = null;
  if (isObj(root.jobMatch)) {
    const jm = root.jobMatch;
    const resumeSkills = new Set(skills.map((s) => s.toLowerCase()));
    const matchedSkills = strList(jm.matchedSkills, 20).filter((s) => resumeSkills.has(s.toLowerCase()));
    const missingSkills = strList(jm.missingSkills, 20).filter((s) => !resumeSkills.has(s.toLowerCase()));
    const total = matchedSkills.length + missingSkills.length;
    const rawScore = typeof jm.matchScore === 'number' ? jm.matchScore : Number(jm.matchScore);
    jobMatch = {
      jobTitle: str(jm.jobTitle, 80) || resume.targetRole,
      // Recompute from the verified lists so the score always matches what is shown.
      matchScore: total > 0 ? Math.round((matchedSkills.length / total) * 100) : Math.max(0, Math.min(100, Math.round(rawScore) || 0)),
      matchedSkills,
      missingSkills,
      tip: str(jm.tip, 240),
    };
  }

  // Final guarantee: every question id is unique (AI-provided ids can repeat too).
  const seenIds = new Set<string>();
  const allQuestions = [...confirmations, ...followUps].slice(0, 4).map((q) => {
    let id = q.id;
    for (let n = 2; seenIds.has(id); n += 1) id = `${q.id}-${n}`;
    seenIds.add(id);
    return { ...q, id };
  });

  return {
    jobMatch,
    resume,
    followUpQuestions: allQuestions,
    suggestions,
    missingFields: strList(root.missingFields, 20, 60),
    extractedHighlights: {
      educationCount: education.length,
      skillsCount: skills.length,
      experienceCount: experience.length,
      projectsCount: projects.length,
    },
  };
}
