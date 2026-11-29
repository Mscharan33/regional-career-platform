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
} from 'lucide-react';
import VoiceAssistant from '@/components/VoiceAssistant';
import { usePendulum } from '@/context/PendulumContext';
import { getLanguageByCode } from '@/data/languages';

export default function VoiceResumeBuilder() {
  const {
    inputLanguage,
    outputLanguage,
    setInputLanguage,
    setOutputLanguage,
    careerInputText,
    setCareerInputText,
    careerLoading,
    resume,
    careerFollowUps,
    careerStats,
    runCareerExtraction,
    submitCareerFollowUp,
  } = usePendulum();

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

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: Reusable Voice Assistant */}
          <VoiceAssistant
            mode="career"
            inputLanguage={inputLanguage}
            outputLanguage={outputLanguage}
            onInputLanguageChange={setInputLanguage}
            onOutputLanguageChange={setOutputLanguage}
            value={careerInputText}
            onChange={setCareerInputText}
            onSubmit={runCareerExtraction}
            submitLabel="Extract & Build Resume"
            loading={careerLoading}
            placeholder="Speak or type naturally: e.g., I completed B.Tech in Computer Science. I know Python, Java and SQL. I completed an internship in web development."
            samplePrompts={samples}
            title="1. Speak or type your background"
            subtitle="Pendulum extracts education, skills, projects, and internship details automatically."
          />

          {/* Right: Live Extraction & Follow-up Conversation (flattened, no nested card borders) */}
          <div className="card-base flex flex-col justify-between gap-6 p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <h3 className="font-display text-lg font-bold text-ink-900">
                  2. What Pendulum Understood
                </h3>
                <span className="chip border-violet-200 bg-violet-50 text-violet-700">
                  Demo AI Parser
                </span>
              </div>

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
                      : 'No project detected yet — answer the follow-up below to add one.'}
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
                    {careerFollowUps.slice(0, 2).map((q) => (
                      <div key={q.id} className="rounded-2xl bg-violet-50/60 p-4">
                        <p className="text-sm font-semibold text-ink-900">{q.question}</p>
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="text"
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
                            className="flex-1 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleFollowUpSubmit(q.id)}
                            disabled={!answers[q.id]?.trim() || careerLoading}
                            className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-45"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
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
