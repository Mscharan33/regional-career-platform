import { apiFetch } from '@/lib/api';
import type {
  CareerFollowUpQuestion,
  JobMatch,
  LanguageCode,
  ResumeData,
  ResumeSuggestion,
} from '@/types/pendulum';

/** Client for the Gemini-backed resume endpoints (server/routes/career.ts). */

export interface CareerAiResult {
  resume: ResumeData;
  followUpQuestions: CareerFollowUpQuestion[];
  suggestions: ResumeSuggestion[];
  jobMatch: JobMatch | null;
  extractedHighlights: {
    educationCount: number;
    skillsCount: number;
    experienceCount: number;
    projectsCount: number;
  };
  engine: { provider: string; model: string; latencyMs: number };
}

export function parseCareerWithAI(
  transcript: string,
  inputLanguage: LanguageCode,
  outputLanguage: LanguageCode,
  jobDescription?: string,
  /** When given, the server merges the new speech into this resume instead of starting over. */
  existingResume?: ResumeData | null
): Promise<CareerAiResult> {
  return apiFetch<CareerAiResult>('/api/career/parse', {
    method: 'POST',
    body: JSON.stringify({
      transcript,
      inputLanguage,
      outputLanguage,
      ...(jobDescription?.trim() ? { jobDescription: jobDescription.trim() } : {}),
      ...(existingResume ? { existingResume } : {}),
    }),
    timeoutMs: 75_000,
  });
}

export function followUpWithAI(
  currentResume: ResumeData,
  question: CareerFollowUpQuestion,
  answer: string,
  inputLanguage: LanguageCode,
  outputLanguage: LanguageCode,
  jobDescription?: string
): Promise<CareerAiResult> {
  return apiFetch<CareerAiResult>('/api/career/follow-up', {
    method: 'POST',
    body: JSON.stringify({
      currentResume,
      question: { id: question.id, field: question.field, question: question.question },
      answer,
      inputLanguage,
      outputLanguage,
      ...(jobDescription?.trim() ? { jobDescription: jobDescription.trim() } : {}),
    }),
    timeoutMs: 75_000,
  });
}
