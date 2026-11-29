import { AI_TOOLS_CATALOG } from '@/data/aiTools';
import { getLanguageByCode } from '@/data/languages';
import {
  AIToolCategory,
  AIToolRecommendation,
  CareerFollowUpQuestion,
  ContentFollowUpQuestion,
  IdeaAnalysis,
  LanguageCode,
  ResumeData,
  ResumeEducation,
  ResumeExperience,
  ResumeFieldDiff,
  ResumeProject,
  ResumeSuggestion,
  ResumeUpdateProposal,
  StructuredPrompt,
} from '@/types/pendulum';

/**
 * MOCK AI SERVICE LAYER
 * ---------------------
 * All functions in this module simulate backend LLM / NLP / Speech-to-Resume intelligence
 * using deterministic client-side parsing and structured demo generators.
 *
 * Replace the body of each async function with a `fetch('/api/...')` call to your
 * backend AI gateway when deploying with live LLM keys. Never expose API keys in client code.
 */

const KNOWN_SKILLS = [
  'Python',
  'Java',
  'SQL',
  'React',
  'Node.js',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'C++',
  'C',
  'Django',
  'Flask',
  'Spring Boot',
  'PostgreSQL',
  'MongoDB',
  'Git',
  'Docker',
  'AWS',
  'REST APIs',
  'Machine Learning',
  'Data Analysis',
  'Excel',
  'Figma',
  'Next.js',
  'Express',
  'Communication',
];

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

export const SAMPLE_EXISTING_RESUME: ResumeData = {
  fullName: 'Ananya Sharma',
  targetRole: 'Software & Web Developer',
  email: 'ananya.sharma@email.com',
  phone: '+91 98765 43210',
  location: 'Hyderabad, India',
  summary:
    'Computer Science graduate with a foundation in Python, Java, and web development fundamentals. Seeking an entry-level software engineering role to build reliable user-facing products.',
  skills: ['Python', 'Java', 'SQL', 'HTML', 'CSS', 'Git'],
  education: [
    {
      id: 'edu-1',
      degree: 'B.Tech in Computer Science & Engineering',
      institution: 'JNTU Hyderabad',
      year: '2025',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Web Development Intern',
      organization: 'Kiran Digital Solutions',
      duration: '3 months',
      highlights: [
        'Built responsive landing pages and form workflows for local small-business clients.',
        'Collaborated with senior developers to fix UI bugs and improve page load speed.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Student Attendance Tracker',
      techStack: 'Python, SQL, HTML/CSS',
      description:
        'Web portal enabling faculty to log attendance and export monthly summary reports.',
    },
  ],
  languages: ['English', 'Hindi', 'Telugu'],
};

function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const matched: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    const token = skill.toLowerCase();
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      matched.push(skill);
    }
  }
  if (lower.includes('web development') && !matched.includes('HTML')) {
    matched.push('HTML', 'CSS');
  }
  return Array.from(new Set(matched));
}

function extractNameFromText(text: string): string {
  const nameMatch = text.match(/(?:i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  if (nameMatch?.[1]) {
    const candidate = nameMatch[1].trim();
    if (!['Completed', 'Doing', 'Working', 'Looking'].includes(candidate)) {
      return candidate
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }
  }
  return 'Your Name';
}

function extractEducationFromText(text: string): ResumeEducation[] {
  const lower = text.toLowerCase();
  const list: ResumeEducation[] = [];
  let degree = '';

  if (lower.includes('b.tech') || lower.includes('btech') || lower.includes('बीटेक') || lower.includes('బి.టెక్') || lower.includes('ಬಿ.ಟೆಕ್') || lower.includes('ബി.ടെക്') || lower.includes('बी.टेक') || lower.includes('বি.টেক') || lower.includes('ਬੀ.ਟੈਕ') || lower.includes('ବି.ଟେକ୍') || lower.includes('বি.টেক') || lower.includes('بی ٹیک')) {
    if (lower.includes('computer') || lower.includes('cs') || lower.includes('कंप्यूटर') || lower.includes('కంప్యూటర్') || lower.includes('கணினி') || lower.includes('ಕಂಪ್ಯೂಟರ್') || lower.includes('കമ്പ്യൂട്ടർ') || lower.includes('कॉम्प्युटर') || lower.includes('কম্পিউটার') || lower.includes('ਕੰਪਿਊਟਰ') || lower.includes('کمپیوٹر')) {
      degree = 'B.Tech in Computer Science';
    } else if (lower.includes('electronics') || lower.includes('ece')) {
      degree = 'B.Tech in Electronics & Communication';
    } else {
      degree = 'B.Tech';
    }
  } else if (lower.includes('b.sc') || lower.includes('bsc')) {
    degree = 'B.Sc in Computer Science';
  } else if (lower.includes('mca')) {
    degree = 'Master of Computer Applications (MCA)';
  } else if (lower.includes('mba')) {
    degree = 'Master of Business Administration (MBA)';
  } else if (lower.includes('b.com') || lower.includes('bcom')) {
    degree = 'Bachelor of Commerce (B.Com)';
  } else if (lower.includes('diploma')) {
    degree = 'Diploma in Engineering';
  }

  const instMatch = text.match(/(?:from|at)\s+([A-Z][A-Za-z0-9\s&.,-]{2,40})/);
  const yearMatch = text.match(/\b(20\d{2})\b/);

  if (degree || instMatch) {
    list.push({
      id: 'edu-parsed-1',
      degree: degree || 'Undergraduate Degree',
      institution: instMatch?.[1]?.trim().replace(/[.,]$/, '') || 'Add College / University Name',
      year: yearMatch?.[1] || 'Year TBD',
    });
  }

  return list;
}

function extractExperienceFromText(text: string): ResumeExperience[] {
  const lower = text.toLowerCase();
  const experiences: ResumeExperience[] = [];

  if (
    lower.includes('internship') ||
    lower.includes('interned') ||
    lower.includes('इंटर्नशिप') ||
    lower.includes('ఇంటర్న్‌షిప్')
  ) {
    const isWeb = lower.includes('web');
    const isData = lower.includes('data') || lower.includes('ml') || lower.includes('ai');
    const role = isWeb
      ? 'Web Development Intern'
      : isData
      ? 'Data & AI Intern'
      : 'Software Engineering Intern';

    const durMatch = text.match(/(\d+\s*(?:month|months|week|weeks|year|years))/i);
    const orgMatch = text.match(/(?:interned at|internship at|worked at)\s+([A-Z][A-Za-z0-9\s&-]{2,32})/);

    experiences.push({
      id: 'exp-parsed-1',
      role,
      organization: orgMatch?.[1]?.trim() || 'Add Company / Startup Name',
      duration: durMatch?.[1] || 'Duration TBD',
      highlights: [
        isWeb
          ? 'Developed and tested responsive web interfaces and backend integrations during the internship.'
          : 'Contributed to production tasks, debugging, and team deliverables in an agile environment.',
      ],
    });
  } else if (lower.includes('worked') || lower.includes('experience') || lower.includes('engineer')) {
    experiences.push({
      id: 'exp-parsed-1',
      role: 'Junior Associate / Developer',
      organization: 'Add Organization Name',
      duration: 'Duration TBD',
      highlights: ['Delivered core tasks and collaborated with cross-functional team members.'],
    });
  }

  return experiences;
}

function extractProjectsFromText(text: string): ResumeProject[] {
  const lower = text.toLowerCase();
  const projects: ResumeProject[] = [];

  if (lower.includes('project') || lower.includes('built a') || lower.includes('created a')) {
    const builtMatch = text.match(/(?:built|created|developed)\s+(?:a|an)\s+([^.,;]{4,60})/i);
    projects.push({
      id: 'proj-parsed-1',
      name: builtMatch?.[1]
        ? builtMatch[1].replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Academic / Personal Project',
      techStack: extractSkillsFromText(text).slice(0, 4).join(', ') || 'Add Tech Stack',
      description: 'Designed and implemented core features to solve a practical user problem.',
    });
  }
  return projects;
}

export function buildFollowUpQuestions(resume: ResumeData): CareerFollowUpQuestion[] {
  const questions: CareerFollowUpQuestion[] = [];

  if (resume.fullName === 'Your Name' || !resume.email.includes('@') || resume.location.startsWith('Add')) {
    questions.push({
      id: 'fq-contact',
      field: 'contact',
      question: 'What full name, city, and email should appear at the top of your resume?',
      placeholder: 'e.g., Rahul Verma, Bengaluru, rahul.verma@email.com',
      answered: false,
    });
  }

  const needsCollege =
    resume.education.length === 0 ||
    resume.education.some((e) => e.institution.startsWith('Add') || e.year === 'Year TBD');
  if (needsCollege) {
    questions.push({
      id: 'fq-edu',
      field: 'education',
      question: 'Which college or university did you attend, and what is your graduation year?',
      placeholder: 'e.g., VNR VJIET Hyderabad, 2025',
      answered: false,
    });
  }

  if (resume.projects.length === 0) {
    questions.push({
      id: 'fq-proj',
      field: 'projects',
      question: 'Can you mention 1–2 projects you built and the tools you used?',
      placeholder: 'e.g., Built an e-commerce web app using React, Node.js, and SQL',
      answered: false,
    });
  }

  if (resume.experience.some((e) => e.organization.startsWith('Add') || e.duration === 'Duration TBD')) {
    questions.push({
      id: 'fq-exp',
      field: 'experience',
      question: 'What was the company name, duration, and one key outcome of your internship?',
      placeholder: 'e.g., 3 months at Nimbus Labs, built customer dashboard APIs',
      answered: false,
    });
  }

  return questions;
}

export function analyzeResumeSuggestions(resume: ResumeData): ResumeSuggestion[] {
  const suggestions: ResumeSuggestion[] = [];

  if (resume.fullName === 'Your Name' || !resume.email.includes('@')) {
    suggestions.push({
      id: 'sug-contact',
      title: 'Complete your contact header',
      detail: 'Add your real name, city, phone, and professional email so recruiters can reach you.',
      priority: 'high',
    });
  }

  if (resume.projects.length === 0) {
    suggestions.push({
      id: 'sug-projects',
      title: 'Add at least 1–2 hands-on projects',
      detail: 'For students and early-career candidates, projects prove how you apply your skills.',
      priority: 'high',
    });
  }

  const hasMetrics = resume.experience.some((e) =>
    e.highlights.some((h) => /\d+%|\d+\+|\d+\s*(users|pages|ms|hours)/i.test(h))
  );
  if (!hasMetrics) {
    suggestions.push({
      id: 'sug-metrics',
      title: 'Include measurable outcomes',
      detail: 'Add numbers to your internship or project bullets (e.g., "reduced load time by 30%" or "served 200+ students").',
      priority: 'medium',
    });
  }

  if (resume.skills.length < 5) {
    suggestions.push({
      id: 'sug-skills',
      title: 'Broaden your technical & tool stack',
      detail: 'Include version control (Git), databases, or frameworks alongside core languages.',
      priority: 'medium',
    });
  }

  if (resume.summary.length < 70) {
    suggestions.push({
      id: 'sug-summary',
      title: 'Strengthen your professional summary',
      detail: 'Use the Summary Generator below to craft a clear 2–3 line pitch tailored to your target role.',
      priority: 'medium',
    });
  }

  return suggestions;
}

export async function generateProfessionalSummary(
  resume: ResumeData,
  tone: 'fresher' | 'impact' | 'concise' = 'impact'
): Promise<string> {
  await delay(200);
  const edu = resume.education[0]?.degree || 'Computer Science graduate';
  const topSkills = resume.skills.slice(0, 4).join(', ') || 'modern software tools';
  const hasExp = resume.experience.length > 0;
  const expPhrase = hasExp
    ? `with practical ${resume.experience[0].role.toLowerCase()} experience`
    : 'with hands-on academic project experience';

  if (tone === 'concise') {
    return `${edu} ${expPhrase} in ${topSkills}. Focused on writing clean, maintainable code and delivering practical solutions.`;
  }
  if (tone === 'fresher') {
    return `Motivated ${edu} skilled in ${topSkills}. Eager to contribute to real-world engineering teams, learn quickly, and build dependable user-focused applications.`;
  }
  return `Results-driven ${resume.targetRole} and ${edu} ${expPhrase}. Proficient in ${topSkills}, with a track record of translating requirements into reliable, user-friendly software.`;
}

export async function parseCareerInput(
  inputText: string,
  outputLanguage: LanguageCode
): Promise<{
  resume: ResumeData;
  followUpQuestions: CareerFollowUpQuestion[];
  suggestions: ResumeSuggestion[];
  extractedHighlights: {
    educationCount: number;
    skillsCount: number;
    experienceCount: number;
    projectsCount: number;
  };
}> {
  await delay(320);
  const trimmed = inputText.trim();
  const skills = extractSkillsFromText(trimmed);
  const education = extractEducationFromText(trimmed);
  const experience = extractExperienceFromText(trimmed);
  const projects = extractProjectsFromText(trimmed);
  const fullName = extractNameFromText(trimmed);

  const lower = trimmed.toLowerCase();
  let targetRole = 'Software Developer';
  if (lower.includes('web') || skills.includes('React') || skills.includes('HTML')) {
    targetRole = 'Web Developer';
  } else if (lower.includes('data') || lower.includes('ml')) {
    targetRole = 'Data / Python Developer';
  } else if (lower.includes('java') && skills.includes('SQL')) {
    targetRole = 'Backend / Software Engineer';
  }

  const langOpt = getLanguageByCode(outputLanguage);
  const resumeLanguages = Array.from(new Set(['English', langOpt.name]));

  const draft: ResumeData = {
    fullName,
    targetRole,
    email: fullName !== 'Your Name' ? `${fullName.toLowerCase().replace(/\s+/g, '.')}@email.com` : 'your.email@example.com',
    phone: '+91 98xxxxxx00',
    location: 'Add City, India',
    summary: '',
    skills: skills.length > 0 ? skills : ['Communication', 'Problem Solving'],
    education:
      education.length > 0
        ? education
        : [
            {
              id: 'edu-default',
              degree: 'Add Your Degree (e.g., B.Tech in Computer Science)',
              institution: 'Add College / University Name',
              year: 'Year TBD',
            },
          ],
    experience,
    projects,
    languages: resumeLanguages,
  };

  draft.summary = await generateProfessionalSummary(draft, 'impact');

  const followUpQuestions = buildFollowUpQuestions(draft);
  const suggestions = analyzeResumeSuggestions(draft);

  return {
    resume: draft,
    followUpQuestions,
    suggestions,
    extractedHighlights: {
      educationCount: education.length,
      skillsCount: skills.length,
      experienceCount: experience.length,
      projectsCount: projects.length,
    },
  };
}

export async function applyCareerFollowUp(
  currentResume: ResumeData,
  question: CareerFollowUpQuestion,
  answerText: string
): Promise<{
  updatedResume: ResumeData;
  followUpQuestions: CareerFollowUpQuestion[];
  suggestions: ResumeSuggestion[];
}> {
  await delay(220);
  const ans = answerText.trim();
  if (!ans) {
    return {
      updatedResume: currentResume,
      followUpQuestions: buildFollowUpQuestions(currentResume),
      suggestions: analyzeResumeSuggestions(currentResume),
    };
  }

  const next: ResumeData = {
    ...currentResume,
    education: currentResume.education.map((e) => ({ ...e })),
    experience: currentResume.experience.map((e) => ({ ...e, highlights: [...e.highlights] })),
    projects: currentResume.projects.map((p) => ({ ...p })),
    skills: [...currentResume.skills],
  };

  if (question.field === 'contact') {
    const emailMatch = ans.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch) next.email = emailMatch[0];
    const parts = ans
      .replace(emailMatch?.[0] ?? '', '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts[0]) next.fullName = parts[0];
    if (parts[1]) next.location = parts[1];
  } else if (question.field === 'education') {
    const yearMatch = ans.match(/\b(20\d{2})\b/);
    const cleanInst = ans.replace(/\b(20\d{2})\b/, '').replace(/[,-]+$/, '').trim();
    if (next.education.length > 0) {
      next.education[0].institution = cleanInst || ans;
      if (yearMatch) next.education[0].year = yearMatch[1];
    } else {
      next.education.push({
        id: `edu-${Date.now()}`,
        degree: 'B.Tech in Computer Science',
        institution: cleanInst || ans,
        year: yearMatch?.[1] || '2025',
      });
    }
  } else if (question.field === 'projects') {
    const foundSkills = extractSkillsFromText(ans);
    next.skills = Array.from(new Set([...next.skills, ...foundSkills]));
    next.projects.push({
      id: `proj-${Date.now()}`,
      name: ans.split(/[.,\-:]/)[0].trim().slice(0, 52) || 'Key Project',
      techStack: foundSkills.join(', ') || next.skills.slice(0, 3).join(', '),
      description: ans,
    });
  } else if (question.field === 'experience') {
    const durMatch = ans.match(/(\d+\s*(?:month|months|week|weeks|year|years))/i);
    if (next.experience.length > 0) {
      if (durMatch) next.experience[0].duration = durMatch[1];
      const orgCandidate = ans.replace(durMatch?.[1] ?? '', '').split(',')[0].trim();
      if (orgCandidate && orgCandidate.length > 2) {
        next.experience[0].organization = orgCandidate.replace(/^at\s+/i, '');
      }
      next.experience[0].highlights = [ans, ...next.experience[0].highlights.slice(0, 1)];
    } else {
      next.experience.push({
        id: `exp-${Date.now()}`,
        role: 'Intern',
        organization: 'Organization',
        duration: durMatch?.[1] || '3 months',
        highlights: [ans],
      });
    }
  }

  next.summary = await generateProfessionalSummary(next, 'impact');

  const remaining = buildFollowUpQuestions(next).map((q) =>
    q.id === question.id ? { ...q, answered: true } : q
  );

  return {
    updatedResume: next,
    followUpQuestions: remaining.filter((q) => !q.answered),
    suggestions: analyzeResumeSuggestions(next),
  };
}

export async function parseUploadedResumeText(rawText: string): Promise<ResumeData> {
  await delay(260);
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ...SAMPLE_EXISTING_RESUME };
  }

  const emailMatch = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = rawText.match(/(?:\+91[\s-]?)?\d{10}/);
  const skills = extractSkillsFromText(rawText);
  const education = extractEducationFromText(rawText);
  const experience = extractExperienceFromText(rawText);
  const projects = extractProjectsFromText(rawText);

  const firstLine = lines[0]?.length <= 45 ? lines[0] : 'Candidate Profile';

  return {
    fullName: firstLine.includes('@') ? 'Candidate Profile' : firstLine,
    targetRole:
      lines[1] && lines[1].length <= 50 && !lines[1].includes('@')
        ? lines[1]
        : 'Software & Web Professional',
    email: emailMatch?.[0] || 'candidate@email.com',
    phone: phoneMatch?.[0] || '+91 98xxxxxx00',
    location: rawText.match(/\b(Hyderabad|Bengaluru|Bangalore|Pune|Chennai|Mumbai|Delhi|Kolkata)\b/i)?.[0] || 'India',
    summary:
      lines.find((l) => l.length > 65) ||
      'Professional seeking opportunities to apply technical and problem-solving skills.',
    skills: skills.length > 0 ? skills : ['Python', 'SQL', 'Communication'],
    education:
      education.length > 0
        ? education
        : [
            {
              id: 'edu-upload-1',
              degree: 'Graduate Degree',
              institution: 'University / College',
              year: '2024',
            },
          ],
    experience:
      experience.length > 0
        ? experience
        : [
            {
              id: 'exp-upload-1',
              role: 'Team Contributor / Intern',
              organization: 'Prior Organization',
              duration: '3 months',
              highlights: ['Supported project implementation and team deliverables.'],
            },
          ],
    projects,
    languages: ['English'],
  };
}

export async function proposeResumeUpdate(
  existing: ResumeData,
  commandText: string
): Promise<ResumeUpdateProposal> {
  await delay(280);
  const cmd = commandText.trim();
  const lower = cmd.toLowerCase();

  const proposed: ResumeData = {
    ...existing,
    skills: [...existing.skills],
    education: existing.education.map((e) => ({ ...e })),
    experience: existing.experience.map((e) => ({ ...e, highlights: [...e.highlights] })),
    projects: existing.projects.map((p) => ({ ...p })),
    languages: [...existing.languages],
  };

  const diffs: ResumeFieldDiff[] = [];

  // 1. Skills update
  const newSkills = extractSkillsFromText(cmd);
  if (lower.includes('skill') || newSkills.length > 0) {
    const skillsToAdd = newSkills.length > 0 ? newSkills : ['React', 'Node.js'];
    const addedOnly = skillsToAdd.filter(
      (s) => !proposed.skills.some((existingSkill) => existingSkill.toLowerCase() === s.toLowerCase())
    );
    if (addedOnly.length > 0) {
      const beforeSkills = proposed.skills.join(', ');
      proposed.skills = [...proposed.skills, ...addedOnly];
      diffs.push({
        section: 'Technical Skills',
        action: 'updated',
        before: beforeSkills || 'None listed',
        after: proposed.skills.join(', '),
      });
    }
  }

  // 2. Internship / experience addition
  if (lower.includes('internship') || lower.includes('experience') || lower.includes('worked at')) {
    const durMatch = cmd.match(/(\d+\s*(?:month|months|year|years))/i);
    const orgMatch = cmd.match(/(?:at|with)\s+([A-Z][A-Za-z0-9\s&-]{2,30})/);
    const role = lower.includes('react') || lower.includes('frontend')
      ? 'Frontend Development Intern'
      : lower.includes('full')
      ? 'Full-Stack Web Intern'
      : 'Recent Software / Web Intern';
    const newExp: ResumeExperience = {
      id: `exp-added-${Date.now()}`,
      role,
      organization: orgMatch?.[1]?.trim() || 'Tech Startup (Recent Internship)',
      duration: durMatch?.[1] || '3 months',
      highlights: [
        cmd.length > 45
          ? cmd
          : 'Built and shipped production features, collaborated on REST APIs, and improved UI responsiveness.',
      ],
    };
    const beforeExp =
      proposed.experience.length > 0
        ? proposed.experience.map((e) => `${e.role} (${e.organization})`).join('; ')
        : 'No internship listed';
    proposed.experience = [newExp, ...proposed.experience];
    diffs.push({
      section: 'Experience',
      action: 'added',
      before: beforeExp,
      after: `${newExp.role} at ${newExp.organization} (${newExp.duration}) + preserved ${existing.experience.length} prior entry(s)`,
    });
  }

  // 3. Project addition
  if (lower.includes('project') || lower.includes('built') || lower.includes('app')) {
    const projectSkills = extractSkillsFromText(cmd);
    const newProject: ResumeProject = {
      id: `proj-added-${Date.now()}`,
      name:
        cmd.length > 36
          ? 'Latest Voice-Added Project'
          : cmd.replace(/^add\s+(?:my\s+)?(?:latest\s+)?project[:\s-]*/i, '').trim() || 'Full-Stack Portfolio Application',
      techStack:
        projectSkills.length > 0
          ? projectSkills.join(', ')
          : proposed.skills.slice(0, 4).join(', '),
      description:
        cmd.length > 42
          ? cmd
          : 'Designed and implemented an end-to-end application with clean UI, structured API endpoints, and database persistence.',
    };
    const beforeProj =
      proposed.projects.length > 0
        ? proposed.projects.map((p) => p.name).join(', ')
        : 'No projects listed';
    proposed.projects = [newProject, ...proposed.projects];
    diffs.push({
      section: 'Projects',
      action: 'added',
      before: beforeProj,
      after: `${newProject.name} (${newProject.techStack}) + preserved existing projects`,
    });
  }

  // 4. Summary strengthening
  if (lower.includes('summary') || lower.includes('stronger') || lower.includes('bio') || diffs.length === 0) {
    const beforeSummary = proposed.summary;
    const strengthened = await generateProfessionalSummary(proposed, 'impact');
    proposed.summary =
      strengthened === beforeSummary
        ? `Impact-oriented ${proposed.targetRole} skilled in ${proposed.skills.slice(0, 5).join(', ')}. Proven ability to build responsive interfaces, collaborate in agile teams, and deliver reliable software solutions.`
        : strengthened;
    diffs.push({
      section: 'Professional Summary',
      action: 'updated',
      before: beforeSummary,
      after: proposed.summary,
    });
  }

  return {
    command: cmd,
    summaryOfChanges: `Prepared ${diffs.length} targeted update${diffs.length > 1 ? 's' : ''} while preserving all existing resume records.`,
    diffs,
    proposedResume: proposed,
  };
}

/* ============================================================================
 * CONTENT MODE — VOICE WITH CONTENT
 * ========================================================================== */

export const CONTENT_EXAMPLE_IDEAS = [
  {
    label: '3D AI Explainer Video',
    idea: 'I want to create a 3D animated video explaining artificial intelligence, but I do not know how to create it.',
  },
  {
    label: 'College Project Website',
    idea: 'I want to build a website for my college project about smart campus waste tracking.',
  },
  {
    label: 'Educational Instagram Page',
    idea: 'I have an idea for an educational Instagram page teaching personal finance in simple language.',
  },
  {
    label: 'Climate Change Presentation',
    idea: 'I want to create a presentation about climate change and local solutions for college students.',
  },
  {
    label: 'Startup Logo Design',
    idea: 'I want to design a logo and brand look for my eco-friendly packaging startup.',
  },
  {
    label: 'Short Animated Ad',
    idea: 'I want to create a short animated advertisement for a homemade snacks business.',
  },
  {
    label: 'Visualize Business Idea',
    idea: 'I want to visualize my business idea for a neighborhood solar battery sharing service.',
  },
];

function detectCategoryAndOutput(ideaLower: string): {
  whatToCreate: string;
  purpose: string;
  targetAudience: string;
  desiredOutput: string;
  styleOrFormat: string;
  primaryCategory: AIToolCategory;
  secondaryCategories: AIToolCategory[];
  whatIsPossible: string;
  recommendedApproach: string;
  whatHelpsMost: string;
  followUpQuestions: ContentFollowUpQuestion[];
} {
  // 1. 3D / Video / Animation / Ad
  if (
    ideaLower.includes('3d') ||
    ideaLower.includes('video') ||
    ideaLower.includes('animated') ||
    ideaLower.includes('animation') ||
    ideaLower.includes('advertisement') ||
    ideaLower.includes('வீடியோ') ||
    ideaLower.includes('వీడియో') ||
    ideaLower.includes('वीडियो') ||
    ideaLower.includes('ವೀಡಿಯೊ') ||
    ideaLower.includes('വീഡിയോ')
  ) {
    const isAd = ideaLower.includes('ad') || ideaLower.includes('business') || ideaLower.includes('product');
    const is3D = ideaLower.includes('3d');
    return {
      whatToCreate: isAd
        ? 'Short animated promotional video'
        : is3D
        ? '3D animated explainer video'
        : 'Short explainer video',
      purpose: isAd ? 'Product promotion & brand awareness' : 'Visual education & concept clarity',
      targetAudience: isAd ? 'Everyday buyers and social media viewers' : 'Students, beginners, and curious learners',
      desiredOutput: is3D
        ? '60–90 second storyboarded 3D explainer video with simple narration'
        : '30–60 second animated ad script, scene visuals, and voiceover',
      styleOrFormat: is3D
        ? 'Friendly 3D visual storytelling with clear step-by-step scenes'
        : 'Upbeat short-form visual scenes with captions',
      primaryCategory: is3D ? 'AI Animation' : 'AI Video Generation',
      secondaryCategories: ['AI Video Generation', 'AI Voice and Audio', 'AI Writing'],
      whatIsPossible:
        'You do not need expensive 3D studio skills. You can generate a simple 4-scene script first, create 3D-style scenes or models with AI video/3D tools, and add a clear voiceover in your own language.',
      recommendedApproach:
        'Start with a short 4-part story (Hook → Simple Example → How It Works → Takeaway), generate visuals scene-by-scene, and combine them with clean narration.',
      whatHelpsMost:
        'Knowing how long the video should be (e.g., 30s reel vs. 2-min YouTube) and whether you want calm educational or energetic storytelling.',
      followUpQuestions: [
        {
          id: 'cfq-audience',
          question: 'Who will watch this video?',
          placeholder: 'e.g., College beginners, school students, or small business customers',
          options: ['Beginners & Students', 'General Social Audience', 'Business Customers'],
        },
        {
          id: 'cfq-length',
          question: 'How long should the video be?',
          placeholder: 'e.g., 30-second reel or 90-second explainer',
          options: ['30 sec Short Clip', '60–90 sec Explainer', '2–3 min Walkthrough'],
        },
        {
          id: 'cfq-style',
          question: 'What visual look do you prefer?',
          placeholder: 'e.g., Bright playful 3D, clean minimalist, or cinematic',
          options: ['Friendly & Colorful 3D', 'Clean Minimalist', 'Cinematic & Bold'],
        },
      ],
    };
  }

  // 2. Website / App / Coding / College project
  if (
    ideaLower.includes('website') ||
    ideaLower.includes('web') ||
    ideaLower.includes('college project') ||
    ideaLower.includes('app') ||
    ideaLower.includes('code') ||
    ideaLower.includes('software')
  ) {
    return {
      whatToCreate: 'Interactive website / web application',
      purpose: ideaLower.includes('college')
        ? 'Academic project demonstration & real-world usability'
        : 'Online showcase & interactive user flow',
      targetAudience: ideaLower.includes('college')
        ? 'Faculty evaluators, students, and campus users'
        : 'Prospective users and clients',
      desiredOutput: 'Responsive multi-section website with clear user flow and demo data',
      styleOrFormat: 'Clean modern web interface, mobile-friendly layout',
      primaryCategory: 'AI Website Building',
      secondaryCategories: ['AI Coding', 'AI Design'],
      whatIsPossible:
        'Modern AI website builders and coding assistants can generate a working responsive website from a plain-language description of your pages and features.',
      recommendedApproach:
        'Describe the 3–4 screens/sections you need, list the main user actions, and generate a working prototype you can preview and refine.',
      whatHelpsMost:
        'Knowing the key pages (e.g., Home, Dashboard, Submit Form) and whether you need login or just an interactive demo.',
      followUpQuestions: [
        {
          id: 'cfq-pages',
          question: 'What are the 2–3 main things a visitor should do on this website?',
          placeholder: 'e.g., View live stats, submit a report, and search records',
          options: ['Showcase Info + Contact Form', 'Interactive Dashboard + Filters', 'User Submission + Tracking'],
        },
        {
          id: 'cfq-style',
          question: 'What design mood fits best?',
          placeholder: 'e.g., Clean academic, bright startup, or dark tech',
          options: ['Clean & Professional', 'Fresh & Student-Friendly', 'Bold Startup Look'],
        },
      ],
    };
  }

  // 3. Presentation / Pitch Deck
  if (
    ideaLower.includes('presentation') ||
    ideaLower.includes('slides') ||
    ideaLower.includes('deck') ||
    ideaLower.includes('climate') ||
    ideaLower.includes('ppt')
  ) {
    return {
      whatToCreate: 'Structured visual presentation deck',
      purpose: 'Clear storytelling, data communication, and audience engagement',
      targetAudience: 'Classmates, teachers, or decision-makers',
      desiredOutput: '8–10 slide presentation outline with key visuals and speaker notes',
      styleOrFormat: 'Visual slides with short bullet points and memorable takeaways',
      primaryCategory: 'AI Presentation Creation',
      secondaryCategories: ['AI Writing', 'AI Image Generation'],
      whatIsPossible:
        'Instead of spending hours formatting slides, AI presentation tools can turn your structured topic prompt into a clean, ready-to-present slide deck in minutes.',
      recommendedApproach:
        'Organize the deck into Problem → Real Examples → Actionable Solutions → Closing Call-to-Action, keeping each slide focused on one clear message.',
      whatHelpsMost:
        'Knowing how many slides you need and whether you are presenting in a classroom, competition, or meeting.',
      followUpQuestions: [
        {
          id: 'cfq-audience',
          question: 'Where will you present these slides?',
          placeholder: 'e.g., College seminar, school class, or startup pitch',
          options: ['College Seminar', 'School Classroom', 'Pitch / Competition'],
        },
        {
          id: 'cfq-length',
          question: 'Roughly how many slides do you want?',
          placeholder: 'e.g., 8 slides for a 5-minute talk',
          options: ['6–8 Slides (Quick)', '10–12 Slides (Detailed)'],
        },
      ],
    };
  }

  // 4. Logo / Branding / Business Visualization / Design
  if (
    ideaLower.includes('logo') ||
    ideaLower.includes('brand') ||
    ideaLower.includes('design') ||
    ideaLower.includes('visualize') ||
    ideaLower.includes('business idea')
  ) {
    const isLogo = ideaLower.includes('logo');
    return {
      whatToCreate: isLogo ? 'Startup logo & brand identity concept' : 'Visual business concept & mockup',
      purpose: 'Communicate brand identity and make the business idea tangible',
      targetAudience: 'Early customers, partners, and investors',
      desiredOutput: isLogo
        ? '3 distinct logo directions with color palette and typography guidance'
        : 'Visual concept board, customer flow summary, and landing preview',
      styleOrFormat: 'Memorable, clean visual identity suited for digital and print',
      primaryCategory: 'AI Design',
      secondaryCategories: ['AI Image Generation', 'AI Website Building'],
      whatIsPossible:
        'You can explore polished logo directions, color palettes, and visual product mockups by describing your business values in simple everyday words.',
      recommendedApproach:
        'Define the feeling you want customers to remember (trustworthy, eco-friendly, bold, handmade) and generate 2–3 distinct visual concepts before picking one.',
      whatHelpsMost:
        'Your brand name (or placeholder), the core feeling/colors you like, and where the logo will be used most.',
      followUpQuestions: [
        {
          id: 'cfq-brand',
          question: 'What 2 words best describe the personality of your startup or business?',
          placeholder: 'e.g., Eco-friendly & modern, or Warm & trustworthy',
          options: ['Modern & Clean', 'Eco-friendly & Warm', 'Bold & Energetic'],
        },
        {
          id: 'cfq-colors',
          question: 'Do you have preferred colors or symbols?',
          placeholder: 'e.g., Leaf green and cream, or let AI suggest',
          options: ['Earth & Green Tones', 'Deep Blue & Gold', 'Let AI Suggest Colors'],
        },
      ],
    };
  }

  // 5. Instagram / Social Educational Page / Writing
  if (
    ideaLower.includes('instagram') ||
    ideaLower.includes('social') ||
    ideaLower.includes('page') ||
    ideaLower.includes('post') ||
    ideaLower.includes('carousel') ||
    ideaLower.includes('write') ||
    ideaLower.includes('blog')
  ) {
    return {
      whatToCreate: 'Educational social content series & carousel plan',
      purpose: 'Teach practical ideas simply and grow an engaged community',
      targetAudience: 'Young adults, students, and regional-language learners',
      desiredOutput: '4-week content calendar + first 5-slide carousel script & captions',
      styleOrFormat: 'Bite-sized, jargon-free visual posts with relatable everyday examples',
      primaryCategory: 'AI Writing',
      secondaryCategories: ['AI Design', 'AI Image Generation'],
      whatIsPossible:
        'You can turn complex topics into friendly, bite-sized carousels, short scripts, and regional-language captions without struggling over phrasing.',
      recommendedApproach:
        'Pick 3 recurring content pillars (Myth vs. Fact, 60-Second Tip, Real-Life Story) and design reusable templates so posting stays effortless.',
      whatHelpsMost:
        'Knowing your audience age group and whether you prefer carousels, short reels, or both.',
      followUpQuestions: [
        {
          id: 'cfq-format',
          question: 'Which format feels easiest for you to start with?',
          placeholder: 'e.g., Swipeable carousels, short talking-head reels, or text graphics',
          options: ['Swipeable Carousels', 'Short Voiceover Reels', 'Mix of Both'],
        },
        {
          id: 'cfq-tone',
          question: 'What tone should your page have?',
          placeholder: 'e.g., Friendly older-sibling vibe, crisp & factual',
          options: ['Friendly & Relatable', 'Crisp & Educational', 'Story-driven'],
        },
      ],
    };
  }

  // Default intelligent creative analysis
  return {
    whatToCreate: 'Structured creative project & execution plan',
    purpose: 'Turn a spoken idea into clear visuals, messaging, and next steps',
    targetAudience: 'Intended learners, viewers, or customers',
    desiredOutput: 'Step-by-step creative blueprint and ready-to-use AI prompt',
    styleOrFormat: 'Clear, accessible, beginner-friendly format',
    primaryCategory: 'AI Writing',
    secondaryCategories: ['AI Design', 'AI Image Generation'],
    whatIsPossible:
      'Pendulum can break almost any raw idea into a plain-language plan, generate a structured AI prompt, and match you with the right specialized AI tool.',
    recommendedApproach:
      'Clarify who this is for and what final result you want to hold in your hands, then run the generated prompt inside the recommended tool.',
    whatHelpsMost:
      'Adding who the audience is and whether you want text, slides, images, video, or a website.',
    followUpQuestions: [
      {
        id: 'cfq-output',
        question: 'What final format do you want to create first?',
        placeholder: 'e.g., A short video, a slide deck, an image set, or a webpage',
        options: ['Visual / Video', 'Slides / Document', 'Website / App'],
      },
      {
        id: 'cfq-audience',
        question: 'Who is this project mainly for?',
        placeholder: 'e.g., Students, customers, or general public',
        options: ['Students & Learners', 'Customers & Clients', 'Community Audience'],
      },
    ],
  };
}

export async function analyzeCreativeIdea(
  ideaText: string,
  _inputLang: LanguageCode,
  outputLang: LanguageCode
): Promise<IdeaAnalysis> {
  await delay(280);
  const cleaned = ideaText.trim();
  const outOpt = getLanguageByCode(outputLang);
  const parsed = detectCategoryAndOutput(cleaned.toLowerCase());

  return {
    rawIdea: cleaned,
    whatToCreate: parsed.whatToCreate,
    purpose: parsed.purpose,
    targetAudience: parsed.targetAudience,
    desiredOutput: parsed.desiredOutput,
    preferredLanguage: `${outOpt.name} (${outOpt.nativeName})`,
    styleOrFormat: parsed.styleOrFormat,
    primaryCategory: parsed.primaryCategory,
    secondaryCategories: parsed.secondaryCategories,
    guidance: {
      whatIsPossible: parsed.whatIsPossible,
      recommendedApproach: parsed.recommendedApproach,
      whatHelpsMost: parsed.whatHelpsMost,
    },
    followUpQuestions: parsed.followUpQuestions,
  };
}

const LANGUAGE_PROMPT_PREFIX: Record<LanguageCode, string> = {
  en: 'Respond clearly in English.',
  hi: 'कृपया सरल और स्पष्ट हिंदी (Hindi) में उत्तर तैयार करें।',
  te: 'దయచేసి సులభమైన మరియు స్పష్టమైన తెలుగులో (Telugu) సమాధానం రూపొందించండి.',
  ta: 'தயவுசெய்து எளிய மற்றும் தெளிவான தமிழில் (Tamil) உருவாக்கவும்.',
  kn: 'ದಯವಿಟ್ಟು ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಕನ್ನಡದಲ್ಲಿ (Kannada) ಉತ್ತರವನ್ನು ರಚಿಸಿ.',
  ml: 'ദയവായി ലളിതവും വ്യക്തവുമായ മലയാളത്തിൽ (Malayalam) തയ്യാറാക്കുക.',
  mr: 'कृपया सोप्या आणि स्पष्ट मराठीत (Marathi) उत्तर तयार करा.',
  bn: 'অনুগ্রহ করে সহজ ও স্পষ্ট বাংলায় (Bengali) উত্তর তৈরি করুন।',
  gu: 'કૃપા કરીને સરળ અને સ્પષ્ટ ગુજરાતીમાં (Gujarati) જવાબ તૈયાર કરો.',
  pa: 'ਕਿਰਪਾ ਕਰਕੇ ਸਰਲ ਅਤੇ ਸਪਸ਼ਟ ਪੰਜਾਬੀ (Punjabi) ਵਿੱਚ ਜਵਾਬ ਤਿਆਰ ਕਰੋ।',
  or: 'ଦୟାକରି ସରଳ ଏବଂ ସ୍ପଷ୍ଟ ଓଡ଼ିଆରେ (Odia) ଉତ୍ତର ପ୍ରସ୍ତୁତ କରନ୍ତୁ।',
  as: 'অনুগ্ৰহ কৰি সহজ আৰু স্পষ্ট অসমীয়াত (Assamese) উত্তৰ প্ৰস্তুত কৰক।',
  ur: 'براہِ کرم سادہ اور واضح اردو (Urdu) میں جواب تیار کریں۔',
};

export async function generateStructuredPrompt(
  analysis: IdeaAnalysis,
  followUpAnswers: Record<string, string>,
  options: {
    outputLanguage: LanguageCode;
    simplify?: boolean;
    variation?: number;
    refinementNote?: string;
  }
): Promise<StructuredPrompt> {
  await delay(240);
  const outOpt = getLanguageByCode(options.outputLanguage);
  const answersList = Object.values(followUpAnswers).filter((v) => v.trim().length > 0);
  const extraContext = answersList.join(' | ');
  const simplify = Boolean(options.simplify);
  const variation = options.variation ?? 0;

  const roleVariants = [
    `Act as an experienced ${analysis.primaryCategory.replace('AI ', '')} specialist and creative mentor.`,
    `You are a practical creative director specializing in ${analysis.whatToCreate.toLowerCase()}.`,
    `Act as a beginner-friendly assistant helping turn a spoken idea into a polished ${analysis.whatToCreate.toLowerCase()}.`,
  ];

  const roleOrContext = simplify
    ? `Act as a helpful assistant for creating a ${analysis.whatToCreate.toLowerCase()}.`
    : roleVariants[variation % roleVariants.length];

  const mainObjective = `Help me create the following based on my idea: "${analysis.rawIdea}".`;

  const importantRequirements = simplify
    ? [
        'Use simple, everyday words with no complicated jargon.',
        'Break the result into clear numbered steps I can follow right away.',
        ...(extraContext ? [`User preferences: ${extraContext}`] : []),
        ...(options.refinementNote ? [`Refinement request: ${options.refinementNote}`] : []),
      ]
    : [
        `Purpose: ${analysis.purpose}.`,
        'Avoid unnecessary technical jargon so the output is easy to review and edit.',
        'Structure the output into clear, actionable sections or scenes.',
        ...(extraContext ? [`Specific user choices: ${extraContext}.`] : []),
        ...(options.refinementNote ? [`Additional voice/text refinement: ${options.refinementNote}.`] : []),
      ];

  const styleAndFormat = simplify
    ? `${analysis.styleOrFormat}. Keep it short and easy to follow.`
    : `${analysis.styleOrFormat}. Ensure smooth flow, clear pacing, and visual clarity.`;

  const targetAudience = answersList[0] || analysis.targetAudience;
  const desiredOutput = analysis.desiredOutput;
  const langInstruction = LANGUAGE_PROMPT_PREFIX[options.outputLanguage];

  const assembledText = simplify
    ? [
        `${langInstruction}`,
        `Role: ${roleOrContext}`,
        `Goal: ${mainObjective}`,
        `Audience: ${targetAudience}`,
        `Style: ${styleAndFormat}`,
        `Output Needed: ${desiredOutput}`,
        `Key Notes:\n${importantRequirements.map((r) => `- ${r}`).join('\n')}`,
      ].join('\n\n')
    : [
        `[Language Instruction]\n${langInstruction}`,
        `[Role & Context]\n${roleOrContext}`,
        `[Main Objective]\n${mainObjective}`,
        `[Target Audience]\n${targetAudience}`,
        `[Important Requirements]\n${importantRequirements.map((r) => `- ${r}`).join('\n')}`,
        `[Style & Format]\n${styleAndFormat}`,
        `[Desired Output]\n${desiredOutput}`,
      ].join('\n\n');

  return {
    roleOrContext,
    mainObjective,
    importantRequirements,
    styleAndFormat,
    targetAudience,
    desiredOutput,
    assembledText,
    languageLabel: `${outOpt.name} (${outOpt.nativeName})`,
    isSimplified: simplify,
  };
}

export function getRecommendedToolsForIdea(analysis: IdeaAnalysis): AIToolRecommendation[] {
  const ideaTokens = analysis.rawIdea.toLowerCase();
  const targetCategories = new Set<AIToolCategory>([
    analysis.primaryCategory,
    ...analysis.secondaryCategories,
  ]);

  const scored = AI_TOOLS_CATALOG.map((tool) => {
    let score = 0;
    if (tool.category === analysis.primaryCategory) score += 10;
    else if (targetCategories.has(tool.category)) score += 6;

    for (const kw of tool.keywords) {
      if (ideaTokens.includes(kw)) score += 2;
    }

    const whyRecommended =
      tool.category === analysis.primaryCategory
        ? `Directly suited for ${analysis.whatToCreate.toLowerCase()} — ${tool.bestFor.toLowerCase()}`
        : `Complements your workflow under ${tool.category} — ${tool.bestFor.toLowerCase()}`;

    return { tool, score, whyRecommended };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 6).map(({ tool, whyRecommended }) => ({ tool, whyRecommended }));
}
