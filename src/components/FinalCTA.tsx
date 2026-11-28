import { motion } from 'framer-motion';
import { Mic, Compass, ArrowRight } from 'lucide-react';

export default function FinalCTA() {
  return (
    <section className="section-pad relative overflow-hidden bg-white">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-4xl border border-ink-100 bg-gradient-to-br from-ink-950 via-ink-900 to-violet-900 px-6 py-16 text-center sm:px-12 sm:py-20"
        >
          {/* glow accents */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-violet-500/30 blur-3xl" />
            <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-sky-500/25 blur-3xl" />
            <div className="absolute inset-0 bg-grid-faint [background-size:48px_48px] opacity-10 [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)]" />
          </div>

          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Your next opportunity starts with one conversation.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/70 sm:text-lg">
              Build your resume, discover better opportunities, and connect with talent across India.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#voice-resume" className="btn-violet group">
                <Mic className="h-4 w-4" />
                Create My Resume
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#jobs"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/10 active:scale-[0.98]"
              >
                <Compass className="h-4 w-4" />
                Explore Jobs
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
