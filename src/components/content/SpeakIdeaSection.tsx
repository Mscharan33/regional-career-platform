import { ArrowDown, Lightbulb, Sparkles, Compass } from 'lucide-react';
import VoiceAssistant from '@/components/VoiceAssistant';
import { usePendulum } from '@/context/PendulumContext';
import { getLanguageByCode } from '@/data/languages';
import { CONTENT_EXAMPLE_IDEAS } from '@/services/aiService';

export default function SpeakIdeaSection() {
  const {
    inputLanguage,
    outputLanguage,
    setInputLanguage,
    setOutputLanguage,
    contentIdeaText,
    setContentIdeaText,
    contentLoading,
    ideaAnalysis,
    runContentAnalysis,
  } = usePendulum();

  const langObj = getLanguageByCode(inputLanguage);

  const samplePrompts = [
    ...CONTENT_EXAMPLE_IDEAS.slice(0, 5).map((item) => ({
      label: item.label,
      text: item.idea,
    })),
    ...(langObj.code !== 'en'
      ? [{ label: `${langObj.name} Sample`, text: langObj.sampleContentPhrase }]
      : []),
  ];

  return (
    <section id="speak-idea" className="section-pad relative bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink-100 to-transparent" />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Speak your idea.{' '}
            <span className="text-tealbrand-600">No prompt engineering needed.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Share what you imagine in your own language. Pendulum understands your goal, asks
            helpful questions, builds the right prompt, and points you to the right AI tools.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          {/* Left: Reusable Voice Assistant in Content mode */}
          <VoiceAssistant
            mode="content"
            inputLanguage={inputLanguage}
            outputLanguage={outputLanguage}
            onInputLanguageChange={setInputLanguage}
            onOutputLanguageChange={setOutputLanguage}
            value={contentIdeaText}
            onChange={setContentIdeaText}
            onSubmit={runContentAnalysis}
            submitLabel="Understand My Idea"
            loading={contentLoading}
            placeholder='Speak or type naturally: e.g., "I want to create a 3D animated video explaining artificial intelligence, but I do not know how to create it."'
            samplePrompts={samplePrompts}
            title="1. Speak or describe your idea"
            subtitle="Say it in plain everyday words — in English or any supported Indian language."
          />

          {/* Right: Live Idea Snapshot & Creative Assistant Preview (flattened) */}
          <div className="card-base flex flex-col justify-between gap-5 p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <h3 className="font-display text-lg font-bold text-ink-900">
                  2. Pendulum Creative Assistant
                </h3>
                <span className="chip border-tealbrand-200 bg-tealbrand-50 text-tealbrand-800">
                  Guided Workflow
                </span>
              </div>

              {ideaAnalysis ? (
                <div className="divide-y divide-ink-100">
                  <div className="py-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-tealbrand-700">
                      <Lightbulb className="h-3.5 w-3.5" />
                      What you want to create
                    </p>
                    <p className="mt-1.5 text-base font-bold text-ink-900">
                      {ideaAnalysis.whatToCreate}
                    </p>
                    <p className="mt-1 text-xs text-ink-600">
                      Category:{' '}
                      <span className="font-semibold text-ink-900">
                        {ideaAnalysis.primaryCategory}
                      </span>{' '}
                      · Output: {ideaAnalysis.desiredOutput}
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-600">
                      <Sparkles className="h-3.5 w-3.5 text-tealbrand-600" />
                      What is possible (in simple words)
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {ideaAnalysis.guidance.whatIsPossible}
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-600">
                      <Compass className="h-3.5 w-3.5 text-amber-600" />
                      Best approach to start
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {ideaAnalysis.guidance.recommendedApproach}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-600">
                  Speak or enter your idea on the left to see Pendulum&rsquo;s guidance.
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-ink-100 pt-4">
              <a href="#how-it-works" className="btn-teal flex-1 justify-center !py-2.5">
                Answer Questions &amp; Refine
                <ArrowDown className="h-4 w-4" />
              </a>
              <a href="#prompt-generator" className="btn-ghost flex-1 justify-center !py-2.5">
                Jump to Prompt
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
