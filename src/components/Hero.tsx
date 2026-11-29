import { motion } from 'framer-motion';
import { Mic, Compass, ArrowRight, Sparkles } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';
import PendulumScene from '@/components/PendulumScene';
import { usePendulum } from '@/context/PendulumContext';

const easeOut = [0.22, 1, 0.36, 1] as const;

const floatLabel = (delay: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.8, delay, ease: easeOut },
});

export default function Hero() {
  const { mode } = usePendulum();
  const isCareer = mode === 'career';

  const badges = isCareer
    ? [
        { pos: 'left-[8%] top-[34%]', dot: 'bg-violet-500', text: 'AI Voice Resume', delay: 0.8 },
        { pos: 'right-[8%] top-[28%]', dot: 'bg-sky-500', text: 'Smart Resume Updater', delay: 1.2 },
        { pos: 'right-[12%] bottom-[22%]', dot: 'bg-emerald-500', text: '13 Indian Languages', delay: 1.5 },
      ]
    : [
        { pos: 'left-[8%] top-[34%]', dot: 'bg-tealbrand-500', text: 'Speak Your Idea', delay: 0.8 },
        { pos: 'right-[8%] top-[28%]', dot: 'bg-sky-500', text: 'AI Prompt Generator', delay: 1.2 },
        { pos: 'right-[12%] bottom-[22%]', dot: 'bg-amberbrand-400', text: 'Right AI Tool Match', delay: 1.5 },
      ];

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[radial-gradient(120%_90%_at_50%_-10%,#ffffff_0%,#f6f5ff_45%,#eef6ff_100%)]"
    >
      {/* faint grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:56px_56px] opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]" />

      {/* 3D scene */}
      <div className="absolute inset-0 z-10">
        <ErrorBoundary fallback={null}>
          <PendulumScene />
        </ErrorBoundary>
      </div>

      {/* floating HTML labels layered over the scene */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        {badges.map((b) => (
          <motion.div
            key={`${mode}-${b.text}`}
            {...floatLabel(b.delay)}
            className={`absolute ${b.pos} glass rounded-2xl px-4 py-2 text-sm font-semibold text-ink-900 shadow-card`}
          >
            <span className={`mr-2 inline-block h-2 w-2 rounded-full ${b.dot}`} />
            {b.text}
          </motion.div>
        ))}
      </div>

      {/* centered copy */}
      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-5xl flex-col items-center justify-center px-6 pt-60 sm:pt-56 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut }}
          className="eyebrow mb-6"
        >
          <Sparkles
            className={`h-3.5 w-3.5 ${isCareer ? 'text-violet-500' : 'text-tealbrand-500'}`}
          />
          Your Language Should Never Limit Your Future
        </motion.div>

        <motion.h1
          key={`h1-${mode}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: easeOut }}
          className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-950 sm:text-6xl md:text-7xl"
        >
          {isCareer ? (
            <>
              Your Voice. Your Skills.
              <br />
              <span className="text-gradient-violet">Your Next Opportunity.</span>
            </>
          ) : (
            <>
              Your Ideas Deserve
              <br />
              <span className="text-gradient-teal">to Be Heard.</span>
            </>
          )}
        </motion.h1>

        <motion.div
          key={`cta-${mode}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: easeOut }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          {isCareer ? (
            <>
              <a href="#voice-resume" className="btn-violet group">
                <Mic className="h-4 w-4" />
                Build Resume With Voice
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a href="#explore" className="btn-ghost group">
                <Compass className="h-4 w-4" />
                Explore Career
              </a>
            </>
          ) : (
            <>
              <a href="#speak-idea" className="btn-teal group">
                <Mic className="h-4 w-4" />
                Create With Your Voice
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a href="#ai-tools" className="btn-ghost group">
                <Compass className="h-4 w-4" />
                Explore AI Tools
              </a>
            </>
          )}
        </motion.div>

      </div>
    </section>
  );
}
