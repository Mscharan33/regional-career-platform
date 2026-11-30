import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AIToolRecommendation,
  CareerFollowUpQuestion,
  IdeaAnalysis,
  JobMatch,
  LanguageCode,
  PendulumMode,
  ResumeData,
  ResumeSuggestion,
  ResumeUpdateProposal,
  StructuredPrompt,
} from '@/types/pendulum';
import {
  analyzeCreativeIdea,
  analyzeResumeSuggestions,
  applyCareerFollowUp,
  buildFollowUpQuestions,
  generateProfessionalSummary,
  generateStructuredPrompt,
  getRecommendedToolsForIdea,
  parseCareerInput,
  proposeResumeUpdate,
  EMPTY_RESUME,
  isResumeEmpty,
  matchResumeToJob,
} from '@/services/aiService';
import { followUpWithAI, parseCareerWithAI } from '@/services/careerApi';
import { mergeResumes, type LockedTopic } from '@/services/resumeMerge';
import { generateContentWithAI, type PromptLanguage } from '@/services/contentApi';

/** Resumes are always written in English (what Indian employers and ATS expect). */
const RESUME_LANGUAGE: LanguageCode = 'en';

/** "yes", "correct", "avunu" (te), "haan / sahi hai" (hi), "aama / seri" (ta)… */
const AFFIRMATIVE_RE =
  /^(yes|y|yeah|yep|yup|correct|right|ok|okay|confirmed?|that'?s (right|correct)|avunu|avnu|haan|han|ha|ji|haan ji|sahi( hai)?|theek( hai)?|aama|aamam|seri|sari)\b/i;

function isAffirmative(answer: string): boolean {
  return AFFIRMATIVE_RE.test(answer.trim());
}

/** Topic of a read-back question, so the same detail is never confirmed twice. */
function confirmationTopic(question: string): string {
  const q = question.toLowerCase();
  if (/e-?mail/.test(q)) return 'email';
  if (/phone|mobile|number/.test(q)) return 'phone';
  if (/name/.test(q)) return 'name';
  if (/college|university|institut/.test(q)) return 'college';
  if (/cgpa|gpa|percentage|score|marks/.test(q)) return 'score';
  if (/year/.test(q)) return 'year';
  if (/city|location|live/.test(q)) return 'location';
  return '';
}

/** All detail topics a follow-up question asks about ("name, city, phone and email…"). */
function topicsInQuestion(question: string): LockedTopic[] {
  const q = question.toLowerCase();
  const topics: LockedTopic[] = [];
  if (/\bname\b/.test(q)) topics.push('name');
  if (/phone|mobile/.test(q)) topics.push('phone');
  if (/e-?mail/.test(q)) topics.push('email');
  if (/city|location|where .*live|address/.test(q)) topics.push('location');
  if (/college|university|institut/.test(q)) topics.push('college');
  if (/cgpa|gpa|percentage|score|marks/.test(q)) topics.push('score');
  if (/year/.test(q)) topics.push('year');
  return topics;
}

/** Details the student TYPED in an answer ("JNTU Kakinada, CGPA 8.4") — no need to read them back. */
function topicsInAnswer(answer: string): LockedTopic[] {
  const a = answer.toLowerCase();
  const topics: LockedTopic[] = [];
  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(a)) topics.push('email');
  if (/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(a)) topics.push('phone');
  if (/cgpa|gpa|%|percentage/.test(a)) topics.push('score');
  if (/\b(19|20)\d{2}\b/.test(a)) topics.push('year');
  if (/college|university|institute|jntu|iit|nit|vit|srm|anna|osmania/.test(a)) topics.push('college');
  return topics;
}

function topicHasValue(resume: ResumeData, topic: LockedTopic): boolean {
  const edu = resume.education[0];
  switch (topic) {
    case 'name':
      return !!resume.fullName.trim();
    case 'phone':
      return !!resume.phone.trim();
    case 'email':
      return !!resume.email.trim();
    case 'location':
      return !!resume.location.trim();
    case 'college':
      return !!edu?.institution.trim();
    case 'score':
      return /cgpa|gpa|%/i.test(edu?.degree ?? '');
    case 'year':
      return !!edu?.year.trim();
  }
}

function withoutConfirmedTopics(
  questions: CareerFollowUpQuestion[],
  confirmed: Set<string>
): CareerFollowUpQuestion[] {
  return questions.filter((q) => !q.isConfirmation || !confirmed.has(confirmationTopic(q.question)));
}

export type CareerEngine =
  | { kind: 'idle' }
  | { kind: 'gemini'; model: string }
  | { kind: 'demo'; reason?: string };

interface PendulumContextValue {
  mode: PendulumMode;
  setMode: (mode: PendulumMode) => void;
  inputLanguage: LanguageCode;
  setInputLanguage: (lang: LanguageCode) => void;
  outputLanguage: LanguageCode;
  setOutputLanguage: (lang: LanguageCode) => void;

  // Login modal state
  isLoginOpen: boolean;
  setIsLoginOpen: (open: boolean) => void;
  userEmail: string | null;
  signInDemo: (email: string) => void;
  signOutDemo: () => void;

  // Career state
  careerInputText: string;
  setCareerInputText: (text: string) => void;
  careerLoading: boolean;
  /** Which parser produced the current resume: Gemini AI or the offline demo parser. */
  careerEngine: CareerEngine;
  careerJobDescription: string;
  setCareerJobDescription: (text: string) => void;
  careerJobMatch: JobMatch | null;
  /** Candidate confirms they really have a skill the job asks for → added to the resume. */
  confirmJobSkill: (skill: string) => void;
  /** Removes a requirement line (e.g. "Power BI or Tableau") from the missing list without adding it. */
  dismissJobItem: (item: string) => void;
  resume: ResumeData;
  setResume: (resume: ResumeData) => void;
  careerFollowUps: CareerFollowUpQuestion[];
  careerSuggestions: ResumeSuggestion[];
  careerStats: {
    educationCount: number;
    skillsCount: number;
    experienceCount: number;
    projectsCount: number;
  };
  runCareerExtraction: (text: string) => Promise<void>;
  /** Clears the resume and all answers to start a brand-new one. */
  startNewResume: () => void;
  submitCareerFollowUp: (question: CareerFollowUpQuestion, answer: string) => Promise<void>;
  regenerateSummary: (tone: 'fresher' | 'impact' | 'concise') => Promise<void>;

  // Career Resume Updater state
  updateProposal: ResumeUpdateProposal | null;
  updateLoading: boolean;
  requestResumeUpdate: (command: string) => Promise<void>;
  approveResumeUpdate: () => void;
  discardResumeUpdate: () => void;

  // Content state
  contentIdeaText: string;
  setContentIdeaText: (text: string) => void;
  contentLoading: boolean;
  ideaAnalysis: IdeaAnalysis | null;
  followUpAnswers: Record<string, string>;
  setFollowUpAnswer: (questionId: string, answer: string) => void;
  structuredPrompt: StructuredPrompt | null;
  promptLoading: boolean;
  recommendedTools: AIToolRecommendation[];
  runContentAnalysis: (idea: string) => Promise<void>;
  rebuildPrompt: (opts?: {
    simplify?: boolean;
    regenerate?: boolean;
    refinementNote?: string;
    overrideOutputLang?: PromptLanguage;
  }) => Promise<void>;
  updatePromptTextManually: (text: string) => void;
  /** Language of the copy-paste prompt ('auto' = best for the recommended tool). */
  contentPromptLanguage: PromptLanguage;
  /** Which engine produced the content analysis: Gemini AI or the offline demo. */
  contentEngine: CareerEngine;
}

const PendulumContext = createContext<PendulumContextValue | null>(null);

function getInitialMode(): PendulumMode {
  if (typeof window === 'undefined') return 'career';
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('mode');
  if (fromQuery === 'content' || fromQuery === 'career') return fromQuery;
  const saved = window.localStorage.getItem('pendulum_mode');
  if (saved === 'content' || saved === 'career') return saved;
  return 'career';
}

export function PendulumProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<PendulumMode>(getInitialMode);
  const [inputLanguage, setInputLanguage] = useState<LanguageCode>('en');
  const [outputLanguage, setOutputLanguage] = useState<LanguageCode>('en');

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Career state starts EMPTY: nothing is pre-filled for the user.
  // Samples are only loaded when the user clicks a sample button.
  const [careerInputText, setCareerInputText] = useState('');
  const [careerLoading, setCareerLoading] = useState(false);
  const [careerEngine, setCareerEngine] = useState<CareerEngine>({ kind: 'idle' });
  /** Optional job description the resume is tailored to. */
  const [careerJobDescription, setCareerJobDescription] = useState('');
  const [careerJobMatch, setCareerJobMatch] = useState<JobMatch | null>(null);
  /** Read-back topics the user already confirmed or corrected in this resume session. */
  const confirmedTopicsRef = useRef<Set<string>>(new Set());
  const [resume, setResumeState] = useState<ResumeData>(EMPTY_RESUME);
  const [careerFollowUps, setCareerFollowUps] = useState<CareerFollowUpQuestion[]>([]);
  const [careerSuggestions, setCareerSuggestions] = useState<ResumeSuggestion[]>([]);
  const [careerStats, setCareerStats] = useState({
    educationCount: 0,
    skillsCount: 0,
    experienceCount: 0,
    projectsCount: 0,
  });

  const [updateProposal, setUpdateProposal] = useState<ResumeUpdateProposal | null>(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  // Content state
  // Content starts EMPTY (sample ideas are buttons), so spoken ideas never mix with a sample.
  const [contentIdeaText, setContentIdeaText] = useState('');
  const [contentLoading, setContentLoading] = useState(false);
  const [ideaAnalysis, setIdeaAnalysis] = useState<IdeaAnalysis | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [structuredPrompt, setStructuredPrompt] = useState<StructuredPrompt | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptVariation, setPromptVariation] = useState(0);
  const [isSimplified, setIsSimplified] = useState(false);
  const [recommendedTools, setRecommendedTools] = useState<AIToolRecommendation[]>([]);
  /** Language of the copy-paste prompt: 'auto' lets the AI pick what the tool understands best. */
  const [contentPromptLanguage, setContentPromptLanguage] = useState<PromptLanguage>('auto');
  const [contentEngine, setContentEngine] = useState<CareerEngine>({ kind: 'idle' });

  const setMode = useCallback((nextMode: PendulumMode) => {
    setModeState(nextMode);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('pendulum_mode', nextMode);
    }
  }, []);

  const setResume = useCallback((next: ResumeData) => {
    setResumeState(next);
    setCareerFollowUps(buildFollowUpQuestions(next));
    setCareerSuggestions(analyzeResumeSuggestions(next));
  }, []);


  const runCareerExtraction = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setCareerLoading(true);
      // Second, third… build: ADD the new speech to the resume already on screen
      // (keeps confirmed name / CGPA / college, asks only for what is still missing).
      const previous = resume;
      const merging = !isResumeEmpty(previous);
      const locked = confirmedTopicsRef.current as Set<LockedTopic>;
      try {
        let result: Awaited<ReturnType<typeof parseCareerInput>>;
        let jobMatch: JobMatch | null = null;
        let fromAI = false;
        try {
          const ai = await parseCareerWithAI(
            text,
            inputLanguage,
            RESUME_LANGUAGE,
            careerJobDescription,
            merging ? previous : null
          );
          result = ai;
          jobMatch = ai.jobMatch ?? null;
          fromAI = true;
          setCareerEngine({ kind: 'gemini', model: ai.engine.model });
        } catch (err) {
          // Server offline, no LLM key, quota or network issue: keep working with the demo parser.
          result = await parseCareerInput(text, RESUME_LANGUAGE);
          setCareerEngine({
            kind: 'demo',
            reason: err instanceof Error ? err.message : 'AI parser unavailable',
          });
        }

        let finalResume = merging ? mergeResumes(previous, result.resume, locked, fromAI) : result.resume;
        if (!fromAI) {
          const tailored = matchResumeToJob(finalResume, careerJobDescription);
          finalResume = tailored.resume;
          jobMatch = tailored.jobMatch;
        }

        if (!merging) confirmedTopicsRef.current = new Set();
        // Offline parser: rebuild questions from the merged resume so filled fields aren't asked again.
        const questions = !fromAI && merging ? buildFollowUpQuestions(finalResume) : result.followUpQuestions;

        setResumeState(finalResume);
        setCareerJobMatch(jobMatch);
        setCareerFollowUps(withoutConfirmedTopics(questions, confirmedTopicsRef.current));
        setCareerSuggestions(result.suggestions);
        setCareerStats({
          educationCount: finalResume.education.length,
          skillsCount: finalResume.skills.length,
          experienceCount: finalResume.experience.length,
          projectsCount: finalResume.projects.length,
        });
        setUpdateProposal(null);
      } finally {
        setCareerLoading(false);
      }
    },
    [careerJobDescription, inputLanguage, resume]
  );

  /** Clears everything for a brand-new resume (the only way to start over). */
  const startNewResume = useCallback(() => {
    setResumeState(EMPTY_RESUME);
    setCareerInputText('');
    setCareerFollowUps([]);
    setCareerSuggestions([]);
    setCareerJobMatch(null);
    setCareerEngine({ kind: 'idle' });
    setCareerStats({ educationCount: 0, skillsCount: 0, experienceCount: 0, projectsCount: 0 });
    setUpdateProposal(null);
    confirmedTopicsRef.current = new Set();
  }, []);

  const submitCareerFollowUp = useCallback(
    async (question: CareerFollowUpQuestion, answer: string) => {
      if (question.isConfirmation) {
        // Remember this topic (name / phone / email…) so it is not asked again or overwritten.
        const topic = confirmationTopic(question.question);
        if (topic) confirmedTopicsRef.current.add(topic);
        if (isAffirmative(answer)) {
          // "Yes / avunu / haan / aama": nothing to change. Close only THIS card, no AI call.
          setCareerFollowUps((prev) => prev.filter((q) => q.id !== question.id));
          return;
        }
      }
      setCareerLoading(true);
      try {
        let updated: ResumeData;
        let followUps: CareerFollowUpQuestion[];
        let suggestions: ResumeSuggestion[];
        try {
          if (careerEngine.kind !== 'gemini') throw new Error('demo mode');
          const ai = await followUpWithAI(
            resume,
            question,
            answer,
            inputLanguage,
            RESUME_LANGUAGE,
            careerJobDescription
          );
          updated = ai.resume;
          followUps = ai.followUpQuestions;
          suggestions = ai.suggestions;
          if (ai.jobMatch) setCareerJobMatch(ai.jobMatch);
        } catch {
          const res = await applyCareerFollowUp(resume, question, answer);
          updated = res.updatedResume;
          followUps = res.followUpQuestions;
          suggestions = res.suggestions;
        }
        setResumeState(updated);
        // Details the student just typed (e.g. "JNTU Kakinada, 2025, CGPA 8.1") are locked:
        // a later Build won't overwrite them or ask about them again.
        for (const topic of [...topicsInQuestion(question.question), ...topicsInAnswer(answer)]) {
          if (topicHasValue(updated, topic)) confirmedTopicsRef.current.add(topic);
        }
        const confirmed = confirmedTopicsRef.current;
        setCareerFollowUps((prev) => {
          // Keep read-backs the user has not answered yet (the AI may not repeat them),
          // then add new questions without duplicating a topic or an id.
          const pending = prev.filter(
            (q) =>
              q.isConfirmation &&
              q.id !== question.id &&
              !confirmed.has(confirmationTopic(q.question))
          );
          const pendingTopics = new Set(pending.map((q) => confirmationTopic(q.question)));
          const ids = new Set(pending.map((q) => q.id));
          const incoming = withoutConfirmedTopics(followUps, confirmed)
            .filter((q) => !(q.isConfirmation && pendingTopics.has(confirmationTopic(q.question))))
            .map((q) => {
              let id = q.id;
              for (let n = 2; ids.has(id); n += 1) id = `${q.id}-${n}`;
              ids.add(id);
              return { ...q, id };
            });
          return [...pending, ...incoming];
        });
        setCareerSuggestions(suggestions);
        setCareerStats({
          educationCount: updated.education.length,
          skillsCount: updated.skills.length,
          experienceCount: updated.experience.length,
          projectsCount: updated.projects.length,
        });
      } finally {
        setCareerLoading(false);
      }
    },
    [careerEngine.kind, careerJobDescription, inputLanguage, resume]
  );

  const regenerateSummary = useCallback(
    async (tone: 'fresher' | 'impact' | 'concise') => {
      const nextSummary = await generateProfessionalSummary(resume, tone);
      const nextResume = { ...resume, summary: nextSummary };
      setResume(nextResume);
    },
    [resume, setResume]
  );

  const requestResumeUpdate = useCallback(
    async (command: string) => {
      if (!command.trim()) return;
      setUpdateLoading(true);
      try {
        const proposal = await proposeResumeUpdate(resume, command);
        setUpdateProposal(proposal);
      } finally {
        setUpdateLoading(false);
      }
    },
    [resume]
  );

  const approveResumeUpdate = useCallback(() => {
    if (!updateProposal) return;
    setResume(updateProposal.proposedResume);
    setCareerStats({
      educationCount: updateProposal.proposedResume.education.length,
      skillsCount: updateProposal.proposedResume.skills.length,
      experienceCount: updateProposal.proposedResume.experience.length,
      projectsCount: updateProposal.proposedResume.projects.length,
    });
    setUpdateProposal(null);
  }, [setResume, updateProposal]);

  const confirmJobSkill = useCallback((skill: string) => {
    const clean = skill.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    // Update the resume directly (keeps the AI's follow-up questions as they are).
    setResumeState((prev) =>
      prev.skills.some((s) => s.toLowerCase() === key) ? prev : { ...prev, skills: [...prev.skills, clean] }
    );
    setCareerStats((prev) => ({ ...prev, skillsCount: prev.skillsCount + 1 }));
    setCareerJobMatch((prev) => {
      if (!prev) return prev;
      const missingSkills = prev.missingSkills.filter((s) => s.toLowerCase() !== key);
      const matchedSkills = prev.matchedSkills.some((s) => s.toLowerCase() === key)
        ? prev.matchedSkills
        : [...prev.matchedSkills, clean];
      const total = matchedSkills.length + missingSkills.length;
      return {
        ...prev,
        matchedSkills,
        missingSkills,
        matchScore: total ? Math.round((matchedSkills.length / total) * 100) : prev.matchScore,
      };
    });
  }, []);

  const dismissJobItem = useCallback((item: string) => {
    const key = item.trim().toLowerCase();
    setCareerJobMatch((prev) => {
      if (!prev) return prev;
      const missingSkills = prev.missingSkills.filter((s) => s.toLowerCase() !== key);
      const total = prev.matchedSkills.length + missingSkills.length;
      return {
        ...prev,
        missingSkills,
        matchScore: total ? Math.round((prev.matchedSkills.length / total) * 100) : prev.matchScore,
      };
    });
  }, []);

  const discardResumeUpdate = useCallback(() => {
    setUpdateProposal(null);
  }, []);

  const runContentAnalysis = useCallback(
    async (idea: string) => {
      if (!idea.trim()) return;
      setContentIdeaText(idea);
      setContentLoading(true);
      setFollowUpAnswers({});
      setIsSimplified(false);
      setPromptVariation(0);
      setContentPromptLanguage('auto');
      try {
        // Gemini + prompt-making skill: the assistant answers in the SPEAK language.
        const ai = await generateContentWithAI({ idea, inputLanguage, promptLanguage: 'auto' });
        setIdeaAnalysis(ai.analysis);
        setStructuredPrompt(ai.structuredPrompt);
        setRecommendedTools(ai.recommendedTools);
        setContentEngine({ kind: 'gemini', model: ai.model });
      } catch (err) {
        // Offline / no key / quota: keep working with the rule-based demo.
        const analysis = await analyzeCreativeIdea(idea, inputLanguage, inputLanguage);
        setIdeaAnalysis(analysis);
        setRecommendedTools(getRecommendedToolsForIdea(analysis));
        setStructuredPrompt(await generateStructuredPrompt(analysis, {}, { outputLanguage: 'en' }));
        setContentEngine({ kind: 'demo', reason: err instanceof Error ? err.message : 'AI unavailable' });
      } finally {
        setContentLoading(false);
      }
    },
    [inputLanguage]
  );

  const setFollowUpAnswer = useCallback((questionId: string, answer: string) => {
    setFollowUpAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const rebuildPrompt = useCallback(
    async (opts?: {
      simplify?: boolean;
      regenerate?: boolean;
      refinementNote?: string;
      overrideOutputLang?: PromptLanguage;
    }) => {
      if (!ideaAnalysis) return;
      setPromptLoading(true);
      const nextSimplify = opts?.simplify !== undefined ? opts.simplify : isSimplified;
      const nextVariation = opts?.regenerate ? promptVariation + 1 : promptVariation;
      const nextPromptLang: PromptLanguage = opts?.overrideOutputLang ?? contentPromptLanguage;
      setIsSimplified(nextSimplify);
      setPromptVariation(nextVariation);
      setContentPromptLanguage(nextPromptLang);
      try {
        if (contentEngine.kind !== 'gemini') throw new Error('demo mode');
        const ai = await generateContentWithAI({
          idea: ideaAnalysis.rawIdea,
          inputLanguage,
          promptLanguage: nextPromptLang,
          followUpAnswers,
          simplify: nextSimplify,
          regenerate: !!opts?.regenerate,
          refinementNote: opts?.refinementNote,
        });
        setIdeaAnalysis(ai.analysis);
        setStructuredPrompt(ai.structuredPrompt);
        if (ai.recommendedTools.length) setRecommendedTools(ai.recommendedTools);
      } catch {
        const prompt = await generateStructuredPrompt(ideaAnalysis, followUpAnswers, {
          outputLanguage: nextPromptLang === 'auto' ? 'en' : nextPromptLang,
          simplify: nextSimplify,
          variation: nextVariation,
          refinementNote: opts?.refinementNote,
        });
        setStructuredPrompt(prompt);
      } finally {
        setPromptLoading(false);
      }
    },
    [contentEngine.kind, contentPromptLanguage, followUpAnswers, ideaAnalysis, inputLanguage, isSimplified, promptVariation]
  );

  const updatePromptTextManually = useCallback((text: string) => {
    setStructuredPrompt((prev) => (prev ? { ...prev, assembledText: text } : prev));
  }, []);

  const signInDemo = useCallback((email: string) => {
    setUserEmail(email.trim() || 'creator@pendulum.ai');
    setIsLoginOpen(false);
  }, []);

  const signOutDemo = useCallback(() => {
    setUserEmail(null);
  }, []);

  const value = useMemo<PendulumContextValue>(
    () => ({
      mode,
      setMode,
      inputLanguage,
      setInputLanguage,
      outputLanguage,
      setOutputLanguage,
      isLoginOpen,
      setIsLoginOpen,
      userEmail,
      signInDemo,
      signOutDemo,
      careerInputText,
      setCareerInputText,
      careerLoading,
      careerEngine,
      careerJobDescription,
      setCareerJobDescription,
      careerJobMatch,
      confirmJobSkill,
      dismissJobItem,
      resume,
      setResume,
      careerFollowUps,
      careerSuggestions,
      careerStats,
      runCareerExtraction,
      startNewResume,
      submitCareerFollowUp,
      regenerateSummary,
      updateProposal,
      updateLoading,
      requestResumeUpdate,
      approveResumeUpdate,
      discardResumeUpdate,
      contentIdeaText,
      setContentIdeaText,
      contentLoading,
      ideaAnalysis,
      followUpAnswers,
      setFollowUpAnswer,
      structuredPrompt,
      promptLoading,
      recommendedTools,
      runContentAnalysis,
      rebuildPrompt,
      updatePromptTextManually,
      contentPromptLanguage,
      contentEngine,
    }),
    [
      approveResumeUpdate,
      careerFollowUps,
      careerInputText,
      careerEngine,
      careerJobDescription,
      careerJobMatch,
      confirmJobSkill,
      dismissJobItem,
      careerLoading,
      careerStats,
      careerSuggestions,
      contentIdeaText,
      contentLoading,
      discardResumeUpdate,
      followUpAnswers,
      ideaAnalysis,
      inputLanguage,
      isLoginOpen,
      mode,
      outputLanguage,
      promptLoading,
      rebuildPrompt,
      recommendedTools,
      regenerateSummary,
      requestResumeUpdate,
      resume,
      runCareerExtraction,
      startNewResume,
      runContentAnalysis,
      setFollowUpAnswer,
      setMode,
      setResume,
      signInDemo,
      signOutDemo,
      structuredPrompt,
      submitCareerFollowUp,
      updateLoading,
      updatePromptTextManually,
      contentPromptLanguage,
      contentEngine,
      updateProposal,
      userEmail,
    ]
  );

  return <PendulumContext.Provider value={value}>{children}</PendulumContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePendulum() {
  const ctx = useContext(PendulumContext);
  if (!ctx) throw new Error('usePendulum must be used within PendulumProvider');
  return ctx;
}
