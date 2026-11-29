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
  languages: string[];
}

export interface CareerFollowUpQuestion {
  id: string;
  field: 'contact' | 'education' | 'projects' | 'experience' | 'role';
  question: string;
  placeholder: string;
  answered: boolean;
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
}
