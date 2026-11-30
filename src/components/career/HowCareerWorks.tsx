import { motion } from 'framer-motion';
import { Mic, FileCheck2, RefreshCw, Sparkles } from 'lucide-react';

const steps = [
  {
    n: '01',
    icon: Mic,
    title: 'Speak Naturally',
    desc: 'Share your degree, skills, internships, or projects in English or your regional language.',
  },
  {
    n: '02',
    icon: Sparkles,
    title: 'Pendulum Organizes',
    desc: 'Extracts education, skills, and experience, then asks simple follow-up questions for gaps.',
  },
  {
    n: '03',
    icon: RefreshCw,
    title: 'Safe Voice Updates',
    desc: 'Upload an existing resume and preview every requested change before approving.',
  },
  {
    n: '04',
    icon: FileCheck2,
    title: 'Edit & Export PDF',
    desc: 'Polish your summary, apply improvement tips, and export a clean ATS-friendly PDF.',
  },
];

export default function HowCareerWorks() {
  return (
    <section id="how-it-works" className="section-pad relative bg-white">
      <div className="mx-auto max-w-6xl">
        {/* How Career Mode Works */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            From spoken background to{' '}
            <span className="text-violet-600">interview-ready resume.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Four clear steps take you from a quick voice note to a structured, editable resume.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="card-base p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-sm font-extrabold text-violet-600">{s.n}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
