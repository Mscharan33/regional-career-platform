import { Circle } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { LanguageCode } from '@/types/pendulum';

export default function Footer() {
  const { mode, setMode, setInputLanguage, setOutputLanguage } = usePendulum();
  const isCareer = mode === 'career';

  const switchModeAndScroll = (targetMode: 'career' | 'content', hash: string) => {
    setMode(targetMode);
    setTimeout(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const pickLang = (code: LanguageCode) => {
    setInputLanguage(code);
    setOutputLanguage(code);
    const target = isCareer ? '#voice-resume' : '#speak-idea';
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-ink-100 bg-ink-50 px-6 py-14 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <a href="#home" className="flex items-center gap-2">
              <span className="relative flex h-7 w-7 items-center justify-center">
                <Circle
                  className={`h-7 w-7 ${isCareer ? 'text-violet-600' : 'text-tealbrand-600'}`}
                  strokeWidth={1.6}
                />
                <span
                  className={`absolute h-1.5 w-1.5 rounded-full ${
                    isCareer ? 'bg-violet-600' : 'bg-tealbrand-600'
                  }`}
                />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-ink-900">
                Pendulum
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">
              Your Language Should Never Limit Your Future. From Students to Opportunities &amp;
              Creators.
            </p>
            <p className="mt-3 text-xs text-ink-600">
              Just speak naturally. Pendulum understands your needs, guides you and helps you take
              action.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
              Voice with Career
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('career', '#voice-resume')}
                  className="text-left hover:text-ink-950"
                >
                  Voice Resume Builder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('career', '#resume-updater')}
                  className="text-left hover:text-ink-950"
                >
                  Resume Updater
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('career', '#resume-preview')}
                  className="text-left hover:text-ink-950"
                >
                  Resume Preview &amp; PDF
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('career', '#explore')}
                  className="text-left hover:text-ink-950"
                >
                  Career Guidance
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
              Voice with Content
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('content', '#speak-idea')}
                  className="text-left hover:text-ink-950"
                >
                  Speak Your Idea
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('content', '#how-it-works')}
                  className="text-left hover:text-ink-950"
                >
                  Idea Understanding
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('content', '#prompt-generator')}
                  className="text-left hover:text-ink-950"
                >
                  AI Prompt Generator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchModeAndScroll('content', '#ai-tools')}
                  className="text-left hover:text-ink-950"
                >
                  Recommended AI Tools
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
              Languages
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
              <li>
                <button type="button" onClick={() => pickLang('hi')} className="text-left hover:text-ink-950">
                  Hindi (हिन्दी)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => pickLang('te')} className="text-left hover:text-ink-950">
                  Telugu (తెలుగు)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => pickLang('ta')} className="text-left hover:text-ink-950">
                  Tamil (தமிழ்)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => pickLang('bn')} className="text-left hover:text-ink-950">
                  Bengali (বাংলা)
                </button>
              </li>
              <li>
                <a href="#about" className="text-left hover:text-ink-950">
                  View all 13 languages
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ink-100 pt-6 text-xs text-ink-600 sm:flex-row">
          <p>© {new Date().getFullYear()} Pendulum. All rights reserved.</p>
          <p>Voice with Career · Voice with Content</p>
        </div>
      </div>
    </footer>
  );
}
