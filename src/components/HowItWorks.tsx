import { motion } from 'framer-motion';
import { Mic, Compass, Handshake } from 'lucide-react';

const steps = [
  {
    n: '01',
    icon: Mic,
    title: 'Speak',
    body: 'Share your professional information naturally through voice. No forms, no blank-page anxiety.',
  },
  {
    n: '02',
    icon: Compass,
    title: 'Discover',
    body: 'Find curated job opportunities matching your profile — from startups to product companies.',
  },
  {
    n: '03',
    icon: Handshake,
    title: 'Connect',
    body: 'Work with regional freelancers who speak your language and build your career network.',
  },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

export default function HowItWorks() {
  return (
    <section id="about" className="section-pad relative overflow-hidden bg-ink-950 text-white">
      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-64 w-96 rounded-full bg-sky-600/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
            How it works
          </span>
          <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Three steps to your next opportunity.
          </h2>
        </div>

        <div className="relative mt-16 grid gap-8 md:grid-cols-3">
          {/* connecting line on desktop */}
          <div className="pointer-events-none absolute left-0 right-0 top-[64px] hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.7, delay: i * 0.15, ease: easeOut }}
                className="relative text-center md:text-left"
              >
                <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md md:mx-0">
                  <Icon className="h-7 w-7 text-violet-300" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-violet-500 text-[10px] font-bold text-white">
                    {s.n}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
