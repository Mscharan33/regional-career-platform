import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Circle, Briefcase, Palette, Globe, LogOut } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { SUPPORTED_LANGUAGES } from '@/data/languages';
import { LanguageCode, PendulumMode } from '@/types/pendulum';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Explore', href: '#explore' },
  { label: 'AI Tools', href: '#ai-tools' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

function ModeSwitcher({
  mode,
  onChange,
  instanceId,
  compact = false,
}: {
  mode: PendulumMode;
  onChange: (m: PendulumMode) => void;
  instanceId: 'desktop' | 'tablet' | 'mobile-bar';
  compact?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="Pendulum Experience Mode"
      className={`relative isolate inline-flex max-w-full items-center rounded-full border border-ink-200 bg-white/95 p-1 shadow-sm ${
        compact ? 'w-full' : ''
      }`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'career'}
        onClick={() => onChange('career')}
        className={`relative flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
          compact ? 'flex-1 py-2' : ''
        } ${mode === 'career' ? 'bg-violet-600 text-white shadow-sm' : 'text-ink-700 hover:text-ink-900'}`}
      >
        {mode === 'career' && (
          <motion.span
            layoutId={`mode-pill-${instanceId}`}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 z-0 rounded-full bg-violet-600 shadow-sm"
          />
        )}
        <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
          <Briefcase className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">Voice with Career</span>
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={mode === 'content'}
        onClick={() => onChange('content')}
        className={`relative flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
          compact ? 'flex-1 py-2' : ''
        } ${mode === 'content' ? 'bg-tealbrand-600 text-white shadow-sm' : 'text-ink-700 hover:text-ink-900'}`}
      >
        {mode === 'content' && (
          <motion.span
            layoutId={`mode-pill-${instanceId}`}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 z-0 rounded-full bg-tealbrand-600 shadow-sm"
          />
        )}
        <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
          <Palette className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">Voice with Content</span>
        </span>
      </button>
    </div>
  );
}

export default function Navbar() {
  const {
    mode,
    setMode,
    inputLanguage,
    setInputLanguage,
    setOutputLanguage,
    setIsLoginOpen,
    userEmail,
    signOutDemo,
  } = usePendulum();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const isCareer = mode === 'career';
  const getStartedHref = isCareer ? '#voice-resume' : '#speak-idea';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLanguageChange = (code: LanguageCode) => {
    setInputLanguage(code);
    setOutputLanguage(code);
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex flex-col items-center px-3 pt-3 sm:px-4"
    >
      <nav
        className={`flex w-full max-w-7xl items-center justify-between gap-2 rounded-full px-3.5 py-2 transition-all duration-300 sm:px-4 ${
          scrolled ? 'glass shadow-card' : 'bg-white/60 backdrop-blur-md border border-white/70'
        }`}
      >
        {/* Left: logo */}
        <a href="#home" className="flex shrink-0 items-center gap-2 pl-1">
          <span className="relative flex h-7 w-7 items-center justify-center">
            <Circle
              className={`h-7 w-7 transition-colors ${
                isCareer ? 'text-violet-600' : 'text-tealbrand-600'
              }`}
              strokeWidth={1.6}
            />
            <span
              className={`absolute h-1.5 w-1.5 rounded-full transition-colors ${
                isCareer ? 'bg-violet-600' : 'bg-tealbrand-600'
              }`}
            />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-ink-950">
            Pendulum
          </span>
        </a>

        {/* Center: links */}
        <div className="hidden items-center gap-0.5 xl:flex">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100/70 hover:text-ink-950"
            >
              {l.label}
            </a>
          ))}
        </div>

        {/* Right: language + mode switcher + login + get started */}
        <div className="hidden items-center gap-2 lg:flex">
          <label className="relative flex items-center">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-600" />
            <select
              aria-label="Preferred language"
              value={inputLanguage}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="appearance-none rounded-full border border-ink-200 bg-white/95 py-1.5 pl-8 pr-6 text-xs font-semibold text-ink-800 outline-none transition hover:border-ink-300 focus:border-violet-500"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </label>

          <ModeSwitcher mode={mode} onChange={setMode} instanceId="desktop" />

          {userEmail ? (
            <button
              type="button"
              onClick={signOutDemo}
              title={`Signed in as ${userEmail}. Click to sign out.`}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-800 hover:bg-ink-50"
            >
              <span className="max-w-[90px] truncate">{userEmail.split('@')[0]}</span>
              <LogOut className="h-3 w-3 text-ink-500" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginOpen(true)}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-700 transition-colors hover:bg-ink-100/60 hover:text-ink-950"
            >
              Login
            </button>
          )}

          <a
            href={getStartedHref}
            className={`${isCareer ? 'btn-violet' : 'btn-teal'} !px-4 !py-2 !text-xs`}
          >
            Get Started
          </a>
        </div>

        {/* Medium screen compact switcher + mobile toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="hidden sm:block">
            <ModeSwitcher mode={mode} onChange={setMode} instanceId="tablet" />
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white/90 text-ink-900"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Always-visible mobile mode switcher on home screen */}
      <div className="mt-2 flex w-full justify-center sm:hidden">
        <ModeSwitcher mode={mode} onChange={setMode} instanceId="mobile-bar" />
      </div>

      {/* Mobile / Tablet dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute left-3 right-3 top-[66px] z-50 lg:hidden"
          >
            <div className="glass rounded-3xl p-4 shadow-card">

              <div className="mb-3">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-600">
                  Language
                </label>
                <select
                  aria-label="Mobile language selector"
                  value={inputLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  className="w-full rounded-2xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink-800 outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-0.5">
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl px-4 py-2.5 text-sm font-medium text-ink-800 transition-colors hover:bg-ink-100/60"
                  >
                    {l.label}
                  </a>
                ))}
              </div>

              <div className="mt-3 flex gap-2 pt-2 border-t border-ink-100">
                {userEmail ? (
                  <button
                    type="button"
                    onClick={() => {
                      signOutDemo();
                      setOpen(false);
                    }}
                    className="btn-ghost flex-1 !py-2.5"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoginOpen(true);
                      setOpen(false);
                    }}
                    className="btn-ghost flex-1 !py-2.5"
                  >
                    Login
                  </button>
                )}
                <a
                  href={getStartedHref}
                  onClick={() => setOpen(false)}
                  className={`${isCareer ? 'btn-violet' : 'btn-teal'} flex-1 !py-2.5`}
                >
                  Get Started
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
