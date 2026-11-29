import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AIToolRecommendation,
  CareerFollowUpQuestion,
  IdeaAnalysis,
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
  CONTENT_EXAMPLE_IDEAS,
  generateProfessionalSummary,
  generateStructuredPrompt,
  getRecommendedToolsForIdea,
  parseCareerInput,
  proposeResumeUpdate,
  SAMPLE_EXISTING_RESUME,
} from '@/services/aiService';

const DEFAULT_CAREER_INPUT =
  'I completed B.Tech in Computer Science. I know Python, Java and SQL. I completed an internship in web development.';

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
    overrideOutputLang?: LanguageCode;
  }) => Promise<void>;
  updatePromptTextManually: (text: string) => void;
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

  // Career initial seeded state so the Resume Preview is immediately rich & interactive
  const [careerInputText, setCareerInputText] = useState(DEFAULT_CAREER_INPUT);
  const [careerLoading, setCareerLoading] = useState(false);
  const [resume, setResumeState] = useState<ResumeData>(SAMPLE_EXISTING_RESUME);
  const [careerFollowUps, setCareerFollowUps] = useState<CareerFollowUpQuestion[]>(() =>
    buildFollowUpQuestions(SAMPLE_EXISTING_RESUME)
  );
  const [careerSuggestions, setCareerSuggestions] = useState<ResumeSuggestion[]>(() =>
    analyzeResumeSuggestions(SAMPLE_EXISTING_RESUME)
  );
  const [careerStats, setCareerStats] = useState({
    educationCount: SAMPLE_EXISTING_RESUME.education.length,
    skillsCount: SAMPLE_EXISTING_RESUME.skills.length,
    experienceCount: SAMPLE_EXISTING_RESUME.experience.length,
    projectsCount: SAMPLE_EXISTING_RESUME.projects.length,
  });

  const [updateProposal, setUpdateProposal] = useState<ResumeUpdateProposal | null>(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  // Content state
  const [contentIdeaText, setContentIdeaText] = useState(CONTENT_EXAMPLE_IDEAS[0].idea);
  const [contentLoading, setContentLoading] = useState(false);
  const [ideaAnalysis, setIdeaAnalysis] = useState<IdeaAnalysis | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [structuredPrompt, setStructuredPrompt] = useState<StructuredPrompt | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptVariation, setPromptVariation] = useState(0);
  const [isSimplified, setIsSimplified] = useState(false);
  const [recommendedTools, setRecommendedTools] = useState<AIToolRecommendation[]>([]);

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

  // Seed initial Content Mode analysis on mount so Content mode feels immediately alive
  useEffect(() => {
    let active = true;
    (async () => {
      const analysis = await analyzeCreativeIdea(CONTENT_EXAMPLE_IDEAS[0].idea, 'en', 'en');
      if (!active) return;
      setIdeaAnalysis(analysis);
      setRecommendedTools(getRecommendedToolsForIdea(analysis));
      const prompt = await generateStructuredPrompt(analysis, {}, { outputLanguage: 'en' });
      if (!active) return;
      setStructuredPrompt(prompt);
    })();
    return () => {
      active = false;
    };
  }, []);

  const runCareerExtraction = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setCareerLoading(true);
      try {
        const result = await parseCareerInput(text, outputLanguage);
        setResumeState(result.resume);
        setCareerFollowUps(result.followUpQuestions);
        setCareerSuggestions(result.suggestions);
        setCareerStats(result.extractedHighlights);
        setUpdateProposal(null);
      } finally {
        setCareerLoading(false);
      }
    },
    [outputLanguage]
  );

  const submitCareerFollowUp = useCallback(
    async (question: CareerFollowUpQuestion, answer: string) => {
      setCareerLoading(true);
      try {
        const res = await applyCareerFollowUp(resume, question, answer);
        setResumeState(res.updatedResume);
        setCareerFollowUps(res.followUpQuestions);
        setCareerSuggestions(res.suggestions);
        setCareerStats({
          educationCount: res.updatedResume.education.length,
          skillsCount: res.updatedResume.skills.length,
          experienceCount: res.updatedResume.experience.length,
          projectsCount: res.updatedResume.projects.length,
        });
      } finally {
        setCareerLoading(false);
      }
    },
    [resume]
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

  const discardResumeUpdate = useCallback(() => {
    setUpdateProposal(null);
  }, []);

  const runContentAnalysis = useCallback(
    async (idea: string) => {
      if (!idea.trim()) return;
      setContentIdeaText(idea);
      setContentLoading(true);
      try {
        const analysis = await analyzeCreativeIdea(idea, inputLanguage, outputLanguage);
        setIdeaAnalysis(analysis);
        setFollowUpAnswers({});
        setIsSimplified(false);
        setPromptVariation(0);
        setRecommendedTools(getRecommendedToolsForIdea(analysis));
        const prompt = await generateStructuredPrompt(analysis, {}, { outputLanguage });
        setStructuredPrompt(prompt);
      } finally {
        setContentLoading(false);
      }
    },
    [inputLanguage, outputLanguage]
  );

  const setFollowUpAnswer = useCallback((questionId: string, answer: string) => {
    setFollowUpAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const rebuildPrompt = useCallback(
    async (opts?: {
      simplify?: boolean;
      regenerate?: boolean;
      refinementNote?: string;
      overrideOutputLang?: LanguageCode;
    }) => {
      if (!ideaAnalysis) return;
      setPromptLoading(true);
      try {
        const nextSimplify = opts?.simplify !== undefined ? opts.simplify : isSimplified;
        const nextVariation = opts?.regenerate ? promptVariation + 1 : promptVariation;
        const targetOutLang = opts?.overrideOutputLang ?? outputLanguage;
        setIsSimplified(nextSimplify);
        setPromptVariation(nextVariation);
        const prompt = await generateStructuredPrompt(ideaAnalysis, followUpAnswers, {
          outputLanguage: targetOutLang,
          simplify: nextSimplify,
          variation: nextVariation,
          refinementNote: opts?.refinementNote,
        });
        setStructuredPrompt(prompt);
      } finally {
        setPromptLoading(false);
      }
    },
    [followUpAnswers, ideaAnalysis, isSimplified, outputLanguage, promptVariation]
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
      resume,
      setResume,
      careerFollowUps,
      careerSuggestions,
      careerStats,
      runCareerExtraction,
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
    }),
    [
      approveResumeUpdate,
      careerFollowUps,
      careerInputText,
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
