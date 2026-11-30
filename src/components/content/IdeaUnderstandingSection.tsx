import {
  MessageCircleQuestion,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';

const EXECUTION_STEPS = [
  { n: '01', t: 'Speak your idea', d: 'Say what you want in any comfortable language.' },
  { n: '02', t: 'Understand intent', d: 'Pendulum identifies output, style, and audience.' },
  { n: '03', t: 'Helpful questions', d: 'Clarify missing details in simple conversation.' },
  { n: '04', t: 'Prepare prompt', d: 'Get a clean, structured, ready-to-use prompt.' },
  { n: '05', t: 'Pick AI tools', d: 'See matched tools with official links.' },
  { n: '06', t: 'Take action', d: 'Copy your prompt and bring your idea to life.' },
];

export default function IdeaUnderstandingSection() {
  const {
    ideaAnalysis,
    followUpAnswers,
    setFollowUpAnswer,
    rebuildPrompt,
    promptLoading,
  } = usePendulum();

  return (
    <section id="how-it-works" className="section-pad relative bg-ink-50">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Guided from raw thought to{' '}
            <span className="text-tealbrand-600">clear execution.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Instead of guessing a random prompt, Pendulum breaks down your intention and asks a
            few simple questions so the final result matches what you pictured.
          </p>
        </div>

        {/* 6-Step Guided Workflow */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {EXECUTION_STEPS.map((s) => (
            <div key={s.n} className="card-base p-4">
              <span className="font-display text-xs font-extrabold text-tealbrand-700">
                STEP {s.n}
              </span>
              <p className="mt-1.5 font-display text-sm font-bold text-ink-900">{s.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">{s.d}</p>
            </div>
          ))}
        </div>

        {ideaAnalysis && (
          <div className="mt-10 grid gap-6 [&>*]:min-w-0 lg:grid-cols-2">
            {/* Left: Extracted Understanding Matrix (flattened) */}
            <div className="card-base p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <h3 className="font-display text-lg font-bold text-ink-900">
                  Idea Breakdown
                </h3>
                <span className="chip border-tealbrand-200 bg-tealbrand-50 text-tealbrand-800">
                  {ideaAnalysis.primaryCategory}
                </span>
              </div>

              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  { label: 'What to create', value: ideaAnalysis.whatToCreate },
                  { label: 'Purpose', value: ideaAnalysis.purpose },
                  { label: 'Target audience', value: ideaAnalysis.targetAudience },
                  { label: 'Desired output', value: ideaAnalysis.desiredOutput },
                  { label: 'Preferred language', value: ideaAnalysis.preferredLanguage },
                  { label: 'Style / format', value: ideaAnalysis.styleOrFormat },
                ].map((item) => (
                  <div key={item.label} className="border-b border-ink-100 pb-3">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-ink-900">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 rounded-xl bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <span className="font-bold">What makes the result even better: </span>
                {ideaAnalysis.guidance.whatHelpsMost}
              </div>
            </div>

            {/* Right: Helpful Follow-up Questions (flattened) */}
            <div className="card-base flex flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-2 border-b border-ink-100 pb-4">
                  <MessageCircleQuestion className="h-5 w-5 text-tealbrand-600" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink-900">
                      Quick Follow-Up Questions
                    </h3>
                    <p className="text-xs text-ink-600">
                      Tap an option or type your answer to tailor your AI prompt.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-ink-100">
                  {ideaAnalysis.followUpQuestions.map((q) => {
                    const currentVal = followUpAnswers[q.id] ?? '';
                    return (
                      <div key={q.id} className="py-4 first:pt-4 last:pb-2">
                        <p className="text-sm font-semibold text-ink-900">{q.question}</p>
                        {q.options && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {q.options.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setFollowUpAnswer(q.id, opt)}
                                className={`chip cursor-pointer ${
                                  currentVal === opt ? 'chip-active-teal' : ''
                                }`}
                              >
                                {currentVal === opt && <CheckCircle2 className="h-3 w-3" />}
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}
                        <input
                          type="text"
                          value={currentVal}
                          onChange={(e) => setFollowUpAnswer(q.id, e.target.value)}
                          placeholder={q.placeholder}
                          className="mt-2.5 w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 outline-none focus:border-tealbrand-600"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={promptLoading}
                onClick={() => {
                  rebuildPrompt();
                  document.getElementById('prompt-generator')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-teal mt-4 w-full"
              >
                {promptLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Apply Answers &amp; Update Prompt
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
