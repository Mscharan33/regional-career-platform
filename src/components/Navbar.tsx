import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Circle } from 'lucide-react';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Voice Resume', href: '#voice-resume' },
  { label: 'Find Jobs', href: '#jobs' },
  { label: 'Freelancers', href: '#freelancers' },
  { label: 'About', href: '#about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3"
    >
      <nav
        className={`flex w-full max-w-6xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 ${
          scrolled ? 'glass shadow-card' : 'bg-transparent'
        }`}
      >
        {/* logo */}
        <a href="#home" className="flex items-center gap-2 pl-1">
          <span className="relative flex h-7 w-7 items-center justify-center">
            <Circle className="h-7 w-7 text-violet-600" strokeWidth={1.5} />
            <span className="absolute h-1.5 w-1.5 rounded-full bg-violet-600" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-ink-950">
            Pendulum
          </span>
        </a>

        {/* desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-100/60 hover:text-ink-950"
            >
              {l.label}
            </a>
          ))}
        </div>

        {/* right side */}
        <div className="hidden items-center gap-2 md:flex">
          <a
            href="#voice-resume"
            className="rounded-full px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:text-ink-950"
          >
            Login
          </a>
          <a href="#voice-resume" className="btn-violet !px-5 !py-2.5">
            Get Started
          </a>
        </div>

        {/* mobile toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white/70 text-ink-900 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute left-4 right-4 top-[68px] z-50 md:hidden"
          >
            <div className="glass rounded-3xl p-3 shadow-card">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-medium text-ink-800 transition-colors hover:bg-ink-100/60"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex gap-2 px-1 pb-1">
                <a
                  href="#voice-resume"
                  onClick={() => setOpen(false)}
                  className="btn-ghost flex-1 !py-2.5"
                >
                  Login
                </a>
                <a
                  href="#voice-resume"
                  onClick={() => setOpen(false)}
                  className="btn-violet flex-1 !py-2.5"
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
