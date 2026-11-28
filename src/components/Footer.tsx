import { Circle } from 'lucide-react';

const groups = [
  {
    title: 'Product',
    links: [
      { label: 'Voice Resume', href: '#voice-resume' },
      { label: 'Find Jobs', href: '#jobs' },
      { label: 'Freelancers', href: '#freelancers' },
      { label: 'How it works', href: '#about' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Careers', href: '#jobs' },
      { label: 'Press', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
  {
    title: 'Languages',
    links: [
      { label: 'Telugu', href: '#freelancers' },
      { label: 'Tamil', href: '#freelancers' },
      { label: 'Hindi', href: '#freelancers' },
      { label: 'Bengali', href: '#freelancers' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-ink-50/40 px-6 py-14 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <a href="#home" className="flex items-center gap-2">
              <span className="relative flex h-7 w-7 items-center justify-center">
                <Circle className="h-7 w-7 text-violet-600" strokeWidth={1.5} />
                <span className="absolute h-1.5 w-1.5 rounded-full bg-violet-600" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-ink-950">
                Pendulum
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-500">
              Voice-first resumes, curated opportunities, and regional freelance talent —
              built for India&rsquo;s next generation of work.
            </p>
            <p className="mt-4 text-xs text-ink-400">
              Built for India&rsquo;s next generation of talent.
            </p>
          </div>

          {groups.map((g) => (
            <div key={g.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
                {g.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-sm text-ink-600 transition-colors hover:text-ink-950"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ink-100 pt-6 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Pendulum. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-ink-700">Privacy</a>
            <a href="#" className="hover:text-ink-700">Terms</a>
            <a href="#" className="hover:text-ink-700">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
