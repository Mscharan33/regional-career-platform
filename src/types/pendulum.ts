export type PendulumMode = 'career' | 'content';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'te'
  | 'ta'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'bn'
  | 'gu'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  bcp47: string;
  speechSupported: boolean;
  sampleCareerPhrase: string;
  sampleContentPhrase: string;
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  year: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  duration: string;
  highlights: string[];
}

export interface ResumeProject {
  id: string;
  name: string;
  techStack: string;
  description: string;
}

export interface ResumeData {
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string[];
  education: ResumeEducation[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  /** e.g. "Python for Data Science — NPTEL (2024)". Only what the student said. */
  certifications: string[];
  languages: string[];
  /**
   * Does the candidate have work/internship experience?
   * false → fresher resume: Certifications replace the Experience section.
   * undefined → decided automatically (true when experience entries exist).
   */
  hasWorkExperience?: boolean;
}

export interface CareerFollowUpQuestion {
  id: string;
  field: 'contact' | 'education' | 'projects' | 'experience' | 'role';
  question: string;
  placeholder: string;
  answered: boolean;
  /** Same question in the speaker's language (from the AI parser), shown under the English one. */
  questionInInputLanguage?: string;
  /** True for read-back checks ("I heard 98480 22338 — correct?"). */
  isConfirmation?: boolean;
}

/** How well the resume fits a pasted job description (skills only the student really has). */
export interface JobMatch {
  jobTitle: string;
  matchScore: number;
  matchedSkills: string[];
  /** Skills the job asks for that the student did NOT mention — never added to the resume. */
  missingSkills: string[];
  tip: string;
}

export interface ResumeSuggestion {
  id: string;
  title: string;
  detail: string;
  priority: 'high' | 'medium';
}

export interface ResumeFieldDiff {
  section: string;
  action: 'added' | 'updated';
  before: string;
  after: string;
}

export interface ResumeUpdateProposal {
  command: string;
  summaryOfChanges: string;
  diffs: ResumeFieldDiff[];
  proposedResume: ResumeData;
}

export type AIToolCategory =
  | 'AI Image Generation'
  | 'AI Video Generation'
  | 'AI Presentation Creation'
  | 'AI Website Building'
  | 'AI Coding'
  | 'AI Voice and Audio'
  | 'AI Writing'
  | 'AI Design'
  | 'AI Animation';

export interface AITool {
  id: string;
  name: string;
  category: AIToolCategory;
  whatItDoes: string;
  bestFor: string;
  officialUrl: string;
  keywords: string[];
}

export interface AIToolRecommendation {
  tool: AITool;
  whyRecommended: string;
}

export interface ContentFollowUpQuestion {
  id: string;
  question: string;
  placeholder: string;
  options?: string[];
}

export interface IdeaAnalysis {
  rawIdea: string;
  whatToCreate: string;
  purpose: string;
  targetAudience: string;
  desiredOutput: string;
  preferredLanguage: string;
  styleOrFormat: string;
  primaryCategory: AIToolCategory;
  secondaryCategories: AIToolCategory[];
  guidance: {
    whatIsPossible: string;
    recommendedApproach: string;
    whatHelpsMost: string;
  };
  followUpQuestions: ContentFollowUpQuestion[];
}

export interface StructuredPrompt {
  roleOrContext: string;
  mainObjective: string;
  importantRequirements: string[];
  styleAndFormat: string;
  targetAudience: string;
  desiredOutput: string;
  assembledText: string;
  languageLabel: string;
  isSimplified: boolean;
  /** 2–4 lines in the speaker's language: what the prompt does and how to use it. */
  explanationInUserLanguage?: string;
}
