import { Mic, Type, ArrowRight } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { isBrowserSpeechRecognitionSupported, SUPPORTED_LANGUAGES } from '@/data/languages';

export default function IndianLanguageSection() {
  const { mode, setMode, inputLanguage, setInputLanguage, setOutputLanguage } = usePendulum();
  const isCareer = mode === 'career';
  const speechApiReady = isBrowserSpeechRecognitionSupported();

  return (
    <section
      id="about"
      className="section-pad relative overflow-hidden bg-ink-950 text-white"
    >
      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className={`absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full blur-3xl ${
            isCareer ? 'bg-violet-600/25' : 'bg-tealbrand-600/25'
          }`}
        />
        <div className="absolute bottom-0 right-0 h-64 w-96 rounded-full bg-sky-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Your Language Should Never Limit Your Future.
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base leading-relaxed text-white/80 text-pretty sm:text-lg">
            From Students to Opportunities &amp; Creators. Speak naturally — Pendulum understands
            your needs, guides you, and helps you take action across 13 Indian languages without
            requiring perfect English.
          </p>
        </div>

        {/* 13 Language Selector Grid */}
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = inputLanguage === lang.code;
            const voiceEnabled = speechApiReady && lang.speechSupported;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setInputLanguage(lang.code);
                  setOutputLanguage(lang.code);
                }}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
                  active
                    ? isCareer
                      ? 'border-violet-400 bg-violet-600/30'
                      : 'border-tealbrand-400 bg-tealbrand-600/30'
                    : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10'
                }`}
              >
                <div>
                  <p className="font-display text-sm font-bold text-white">{lang.name}</p>
                  <p className="text-xs text-white/75">{lang.nativeName}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${
                    voiceEnabled
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'bg-white/15 text-white/85'
                  }`}
                >
                  {voiceEnabled ? <Mic className="h-3 w-3" /> : <Type className="h-3 w-3" />}
                  {voiceEnabled ? 'Voice + Text' : 'Text Mode'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dual Experience Switch Callout */}
        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-md sm:flex-row sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
              One platform · Two experiences
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-white">
              {isCareer
                ? 'Want to turn creative ideas into AI prompts & tools?'
                : 'Ready to build or update your professional resume by voice?'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setMode(isCareer ? 'content' : 'career');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`${isCareer ? 'btn-teal' : 'btn-violet'} shrink-0`}
          >
            {isCareer ? 'Switch to Voice with Content' : 'Switch to Voice with Career'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
