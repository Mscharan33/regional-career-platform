import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Mic, Compass, ArrowRight, Sparkles } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';

const PendulumScene = lazy(() => import('@/components/PendulumScene'));

const easeOut = [0.22, 1, 0.36, 1] as const;

const floatLabel = (delay: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.8, delay, ease: easeOut },
});

export default function Hero() {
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
          <Suspense fallback={<div className="h-full w-full" />}>
            <PendulumScene />
          </Suspense>
        </ErrorBoundary>
      </div>

      {/* floating HTML labels layered over the scene */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        <motion.div
          {...floatLabel(0.8)}
          className="absolute left-[8%] top-[34%] glass rounded-2xl px-4 py-2 text-sm font-semibold text-ink-900 shadow-card"
        >
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-violet-500" />
          AI Voice Resume
        </motion.div>
        <motion.div
          {...floatLabel(1.2)}
          className="absolute right-[8%] top-[28%] glass rounded-2xl px-4 py-2 text-sm font-semibold text-ink-900 shadow-card"
        >
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-sky-500" />
          Curated Job Opportunities
        </motion.div>
        <motion.div
          {...floatLabel(1.5)}
          className="absolute right-[12%] bottom-[22%] glass rounded-2xl px-4 py-2 text-sm font-semibold text-ink-900 shadow-card"
        >
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Regional Freelancers
        </motion.div>
      </div>

      {/* centered copy */}
      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-5xl flex-col items-center justify-center px-6 pt-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut }}
          className="eyebrow mb-6"
        >
          <Sparkles className="h-3.5 w-3.5 text-violet-500" />
          Built for India&rsquo;s next generation of talent
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: easeOut }}
          className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-950 sm:text-6xl md:text-7xl"
        >
          Your Voice. Your Skills.
          <br />
          <span className="text-gradient-violet">Your Next Opportunity.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: easeOut }}
          className="mt-6 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg md:text-xl"
        >
          Create your professional resume with your voice, discover handpicked career
          opportunities, and connect with freelancers who speak your language.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: easeOut }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          <a href="#voice-resume" className="btn-violet group">
            <Mic className="h-4 w-4" />
            Build Resume with Voice
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a href="#jobs" className="btn-ghost group">
            <Compass className="h-4 w-4" />
            Explore Opportunities
          </a>
        </motion.div>

        {/* scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-ink-400"
        >
          <div className="flex h-9 w-5 items-start justify-center rounded-full border border-ink-200 p-1">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="h-1.5 w-1 rounded-full bg-ink-400"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
