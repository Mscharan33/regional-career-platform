import { motion } from 'framer-motion';
import { Mic, FileCheck2, RefreshCw, Sparkles, Compass, Wand2 } from 'lucide-react';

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

const careerTools = [
  {
    icon: Mic,
    title: 'AI Resume Builder',
    desc: 'Turn spoken career stories into structured resume sections without blank-page stress.',
    href: '#voice-resume',
  },
  {
    icon: RefreshCw,
    title: 'Resume Updater',
    desc: 'Update skills, internships, and projects through voice with a transparent before/after diff.',
    href: '#resume-updater',
  },
  {
    icon: Wand2,
    title: 'Professional Summary Generator',
    desc: 'Switch between Fresher, Impact-Focused, and Concise summary styles in one click.',
    href: '#resume-preview',
  },
  {
    icon: Sparkles,
    title: 'Resume Improvement Suggestions',
    desc: 'Spot missing metrics, incomplete headers, or thin project descriptions right away.',
    href: '#resume-preview',
  },
  {
    icon: Compass,
    title: 'Career Guidance',
    desc: 'See next skills to highlight, role alignment, and interview talking points tailored to you.',
    href: '#explore',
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

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

        {/* Career AI Capabilities (#ai-tools target in Career mode) */}
        <div id="ai-tools" className="mt-20 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
                Everything you need to craft and refine your resume
              </h3>
              <p className="mt-2 text-sm text-ink-600">
                Dedicated Career tools built around voice input and non-destructive editing.
              </p>
            </div>
            <a
              href="#resume-preview"
              className="text-sm font-semibold text-violet-700 hover:text-violet-800"
            >
              Jump to Resume Studio →
            </a>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {careerTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <a
                  key={tool.title}
                  href={tool.href}
                  className="card-base group p-5 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-card-hover"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-display text-base font-bold text-ink-900">
                    {tool.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{tool.desc}</p>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
