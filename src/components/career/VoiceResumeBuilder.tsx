import { useState } from 'react';
import {
  GraduationCap,
  Code2,
  Briefcase,
  FolderGit2,
  HelpCircle,
  Send,
  ArrowDown,
  CheckCircle2,
  FileText,
  Target,
  Plus,
} from 'lucide-react';
import VoiceAssistant from '@/components/VoiceAssistant';
import { usePendulum } from '@/context/PendulumContext';
import { getLanguageByCode } from '@/data/languages';
import { isResumeEmpty } from '@/services/aiService';

/**
 * Turns job requirements into tappable skill chips: splits "Power BI or Tableau" / "Git/GitHub"
 * into separate skills and drops filler words ("good communication" → "Communication").
 */
function splitJobSkills(items: string[]): Array<{ label: string; original: string }> {
  const seen = new Set<string>();
  const out: Array<{ label: string; original: string }> = [];
  for (const original of items) {
    for (const part of original.split(/\s+or\s+|\s*\/\s*|\s*,\s*/i)) {
      const cleaned = part
        .replace(/^(good|basic|strong|excellent|working|solid|hands-on)\s+(knowledge of\s+)?/i, '')
        .replace(/\s+skills?$/i, '')
        .trim();
      if (!cleaned) continue;
      const label = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      const key = label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ label, original });
      }
    }
  }
  return out;
}

const SAMPLE_JOB_DESCRIPTION = `Hiring: Data Analyst (Fresher)
We are looking for a Data Analyst to join our Hyderabad team.
Requirements: SQL, Excel, Python, Power BI or Tableau, basic statistics and good communication.
You will clean data, build dashboards and share insights with business teams.`;

export default function VoiceResumeBuilder() {
  const {
    inputLanguage,
    setInputLanguage,
    careerInputText,
    setCareerInputText,
    careerLoading,
    resume,
    careerFollowUps,
    careerStats,
    careerEngine,
    careerJobDescription,
    setCareerJobDescription,
    careerJobMatch,
    confirmJobSkill,
    dismissJobItem,
    runCareerExtraction,
    startNewResume,
    submitCareerFollowUp,
  } = usePendulum();
  const hasResume = !isResumeEmpty(resume);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const langObj = getLanguageByCode(inputLanguage);

  const samples = [
    {
      label: 'B.Tech CS + Internship',
      text: 'I completed B.Tech in Computer Science. I know Python, Java and SQL. I completed an internship in web development.',
    },
    {
      label: 'With Projects & Name',
      text: "Hi, I'm Karthik. I completed B.Tech in Computer Science from JNTU in 2025. I know React, TypeScript, Python and SQL. I built an expense tracker app and completed a 3-month web development internship at Nimbus Labs.",
    },
    ...(langObj.code !== 'en'
      ? [
          {
            label: `${langObj.name} Sample`,
            text: langObj.sampleCareerPhrase,
          },
        ]
      : []),
  ];

  const handleFollowUpSubmit = async (qId: string) => {
    const q = careerFollowUps.find((item) => item.id === qId);
    const ans = answers[qId];
    if (!q || !ans?.trim()) return;
    await submitCareerFollowUp(q, ans);
    setAnswers((prev) => ({ ...prev, [qId]: '' }));
  };

  return (
    <section id="voice-resume" className="section-pad relative bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink-100 to-transparent" />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Speak your story. Get an{' '}
            <span className="text-violet-600">ATS-ready resume.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Speak naturally about your education, skills, and internships. Pendulum extracts the
            structure, asks for missing details, and drafts professional sections.
          </p>
        </div>

        <div className="mt-6 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: Reusable Voice Assistant */}
          <VoiceAssistant
            mode="career"
            inputLanguage={inputLanguage}
            outputLanguage="en"
            onInputLanguageChange={setInputLanguage}
            onOutputLanguageChange={() => {}}
            showOutputLanguage={false}
            value={careerInputText}
            onChange={setCareerInputText}
            onSubmit={runCareerExtraction}
            submitLabel={
              hasResume
                ? 'Add to My Resume'
                : careerJobDescription.trim()
                ? 'Build Resume for This Job'
                : 'Extract & Build Resume'
            }
            loading={careerLoading}
            placeholder={
              hasResume
                ? 'Say what is still missing, e.g. your phone number, email or city…'
                : `Speak or type in ${langObj.name}, e.g. "${langObj.sampleCareerPhrase}"`
            }
            samplePrompts={samples}
            title="1. Speak or type your background"
            subtitle={
              hasResume
                ? 'Your resume is saved below. Speak again to add missing details: what you already confirmed stays.'
                : 'Talk about your studies, skills, projects and internships in your own language.'
            }
            extraContent={
              <div>
                {hasResume && (
                  <div className="mb-3 flex flex-col items-start gap-1 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                    <span>
                      <strong>Adding to {resume.fullName || 'your'} resume.</strong> New details are merged in.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Start a new resume? Everything on the current resume will be cleared.')) {
                          startNewResume();
                        }
                      }}
                      className="shrink-0 font-semibold text-emerald-800 underline-offset-2 hover:underline"
                    >
                      Start a new resume
                    </button>
                  </div>
                )}
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="target-job-description"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-600"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Target job description (optional)
                  </label>
                  {careerJobDescription ? (
                    <button
                      type="button"
                      onClick={() => setCareerJobDescription('')}
                      className="text-xs font-semibold text-ink-600 hover:text-ink-900"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCareerJobDescription(SAMPLE_JOB_DESCRIPTION)}
                      className="text-xs font-semibold text-violet-700 hover:text-violet-800"
                    >
                      Use sample job
                    </button>
                  )}
                </div>
                <textarea
                  id="target-job-description"
                  value={careerJobDescription}
                  onChange={(e) => setCareerJobDescription(e.target.value)}
                  rows={3}
                  placeholder="Paste the job you're applying for. Your resume will be tailored to it using only your real skills."
                  className="w-full resize-y rounded-2xl border border-ink-200 bg-white p-3.5 text-sm leading-relaxed text-ink-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>
            }
          />

          {/* Right: Live Extraction & Follow-up Conversation (flattened, no nested card borders) */}
          <div className="card-base flex flex-col justify-between gap-6 p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <h3 className="font-display text-lg font-bold text-ink-900">
                  2. What Pendulum Understood
                </h3>
                {careerEngine.kind === 'gemini' && (
                  <span
                    className="chip shrink-0 whitespace-nowrap border-emerald-200 bg-emerald-50 text-emerald-800"
                    title={`Model: ${careerEngine.model}`}
                  >
                    AI · Gemini
                  </span>
                )}
                {careerEngine.kind === 'demo' && (
                  <span
                    className="chip shrink-0 whitespace-nowrap border-violet-200 bg-violet-50 text-violet-700"
                    title={careerEngine.reason ? `AI unavailable: ${careerEngine.reason}` : undefined}
                  >
                    Demo Parser
                  </span>
                )}
              </div>

              {/* Job match (only when a job description was given) */}
              {careerJobMatch && (
                <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-ink-900">
                      <Target className="h-4 w-4 text-violet-600" />
                      Match for {careerJobMatch.jobTitle || 'this job'}
                    </p>
                    <span className="font-display text-2xl font-extrabold text-violet-700">
                      {careerJobMatch.matchScore}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all"
                      style={{ width: `${careerJobMatch.matchScore}%` }}
                    />
                  </div>
                  {careerJobMatch.matchedSkills.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-emerald-800">You have (highlighted first)</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {careerJobMatch.matchedSkills.map((s) => (
                          <span key={s} className="chip border-emerald-200 bg-white text-emerald-800">
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {careerJobMatch.missingSkills.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-amber-800">
                        Job also asks for: tap the ones you really know to add them to your resume
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {splitJobSkills(careerJobMatch.missingSkills).map(({ label, original }) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => {
                              confirmJobSkill(label);
                              // Compound items ("Power BI or Tableau") leave the list once one part is confirmed.
                              if (original !== label) dismissJobItem(original);
                            }}
                            title={`I know ${label}: add it to my resume`}
                            className="chip cursor-pointer border-amber-200 bg-white text-amber-800 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                          >
                            <Plus className="h-3 w-3" />
                            {label}
                          </button>
                        ))}
                      </div>
                      <p className="mt-1.5 text-[11px] text-ink-600">
                        Only add skills you can explain in an interview. The rest are your next learning goals.
                      </p>
                    </div>
                  )}
                  {careerJobMatch.tip && (
                    <p className="mt-3 text-xs leading-relaxed text-ink-700">{careerJobMatch.tip}</p>
                  )}
                </div>
              )}

              {/* Extracted breakdown using clean dividers */}
              <dl className="divide-y divide-ink-100">
                <div className="grid gap-4 py-4 sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                      <GraduationCap className="h-3.5 w-3.5 text-violet-600" />
                      Education
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-ink-900">
                      {resume.education[0]?.degree || 'None detected yet'}
                    </dd>
                    <dd className="text-xs text-ink-600">{resume.education[0]?.institution}</dd>
                  </div>

                  <div>
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                      <Briefcase className="h-3.5 w-3.5 text-violet-600" />
                      Experience
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-ink-900">
                      {resume.experience.length > 0
                        ? resume.experience[0].role
                        : `${careerStats.experienceCount} entries`}
                    </dd>
                    <dd className="text-xs text-ink-600">
                      {resume.experience[0]?.organization || 'No internship mentioned yet'}
                    </dd>
                  </div>
                </div>

                <div className="py-4">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                    <Code2 className="h-3.5 w-3.5 text-violet-600" />
                    Technical Skills ({resume.skills.length})
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {resume.skills.length === 0 && (
                      <span className="text-sm text-ink-500">None detected yet</span>
                    )}
                    {resume.skills.map((skill) => (
                      <span
                        key={skill}
                        className="chip border-violet-200 bg-violet-50/70 text-violet-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                    <FolderGit2 className="h-3.5 w-3.5 text-violet-600" />
                    Projects ({resume.projects.length})
                  </dt>
                  <dd className="mt-1 text-sm text-ink-700">
                    {resume.projects.length > 0
                      ? resume.projects.map((p) => p.name).join(' · ')
                      : isResumeEmpty(resume)
                      ? 'None detected yet'
                      : 'No project detected yet. Answer the follow-up below to add one.'}
                  </dd>
                </div>
              </dl>

              {/* Missing Info Follow-up Questions */}
              <div className="border-t border-ink-100 pt-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-600">
                  <HelpCircle className="h-3.5 w-3.5 text-amber-600" />
                  Follow-up questions to complete your resume
                </p>

                {careerFollowUps.length > 0 ? (
                  <div className="mt-3 space-y-4">
                    {careerFollowUps.slice(0, 3).map((q) => (
                      <div
                        key={q.id}
                        className={`rounded-2xl p-4 ${q.isConfirmation ? 'bg-amber-50/80' : 'bg-violet-50/60'}`}
                      >
                        {q.isConfirmation && (
                          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                            Please confirm
                          </p>
                        )}
                        <p className="text-sm font-semibold text-ink-900">{q.question}</p>
                        {q.questionInInputLanguage &&
                          q.questionInInputLanguage.trim().toLowerCase() !==
                            q.question.trim().toLowerCase() && (
                          <p className="mt-0.5 text-sm text-ink-600">{q.questionInInputLanguage}</p>
                        )}
                        {q.isConfirmation && (
                          <button
                            type="button"
                            onClick={() => submitCareerFollowUp(q, 'yes')}
                            disabled={careerLoading}
                            className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-45"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Yes, correct
                          </button>
                        )}
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="text"
                            aria-label={q.isConfirmation ? `Correct value for: ${q.question}` : q.question}
                            value={answers[q.id] ?? ''}
                            onChange={(e) =>
                              setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleFollowUpSubmit(q.id);
                              }
                            }}
                            placeholder={q.placeholder}
                            className="min-w-0 flex-1 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleFollowUpSubmit(q.id)}
                            disabled={!answers[q.id]?.trim() || careerLoading}
                            className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-45"
                          >
                            <Send className="h-3.5 w-3.5" />
                            {q.isConfirmation ? 'Fix' : 'Add'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : isResumeEmpty(resume) ? (
                  <div className="mt-3 rounded-2xl bg-ink-50 p-3.5 text-sm font-medium text-ink-700">
                    Tap the mic (or use Wispr Flow) and tell us about your studies, skills, projects
                    and internships in any language. Then press <strong>Extract &amp; Build Resume</strong>.
                    We&rsquo;ll ask about anything missing.
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    Core resume sections are complete. Fine-tune every detail below.
                  </div>
                )}
              </div>
            </div>

            <a href="#resume-preview" className="btn-ghost w-full justify-center">
              View &amp; Edit Full Resume Preview
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
