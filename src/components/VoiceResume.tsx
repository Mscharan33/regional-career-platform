import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Square,
  Check,
  FileText,
  Sparkles,
  Wand2,
  Download,
  Info,
  RefreshCw,
} from 'lucide-react';

type Phase = 'idle' | 'recording' | 'processing' | 'done';

const SAMPLE_JD = `We are hiring a Frontend Engineer with 1–3 years of experience. Must know React, TypeScript, and Tailwind CSS. Familiarity with REST APIs, accessibility, and testing (Jest) is a plus. You will build user-facing dashboards in a fast-moving product team.`;

// Simulated transcription that streams in word-by-word once recording starts.
const TRANSCRIPT = `Hi, I'm Aarav. I completed my B.Tech in Computer Science from VNR Vignana Jyothi in 2024. I know React, TypeScript, JavaScript, HTML, CSS, and Tailwind really well. I built a college event dashboard and a movie booking app as projects. I also interned at a startup for three months where I worked on a customer-facing dashboard using React and REST APIs. I'm comfortable with Git and basic accessibility. I don't have much experience with Jest or automated testing yet, but I'm learning it.`;

const EXTRACTED_SKILLS = ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'REST APIs', 'Git', 'Accessibility'];
const MISSING_SKILLS = ['Jest', 'Testing'];

const RESUME_PREVIEW = {
  name: 'Aarav Mehta',
  title: 'Frontend Engineer',
  contact: 'aarav.mehta@email.com · Hyderabad, India · +91 98xxxxxx21',
  summary:
    'Frontend-focused engineer with a B.Tech in CS and 3 months of startup internship experience. Builds accessible, responsive dashboards in React and TypeScript.',
  sections: [
    {
      heading: 'Skills',
      items: ['React, TypeScript, JavaScript', 'Tailwind CSS, HTML, CSS', 'REST APIs, Git, Accessibility'],
    },
    {
      heading: 'Projects',
      items: [
        'College Event Dashboard — React + TypeScript dashboard for managing fests and registrations.',
        'Movie Booking App — Seat selection, payments mock, and showtimes UI.',
      ],
    },
    {
      heading: 'Experience',
      items: ['Frontend Intern, Nimbus Labs (3 months) — Built customer-facing dashboard with React + REST APIs.'],
    },
    {
      heading: 'Education',
      items: ['B.Tech, Computer Science — VNR Vignana Jyothi (2021–2024).'],
    },
  ],
};

function Waveform({ active }: { active: boolean }) {
  const bars = 28;
  return (
    <div className="flex h-16 items-center justify-center gap-1">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-violet-500 to-sky-400"
          animate={
            active
              ? { height: [4, 8 + ((i * 7) % 36), 4] }
              : { height: 4 }
          }
          transition={
            active
              ? { repeat: Infinity, duration: 0.7 + (i % 5) * 0.08, ease: 'easeInOut', delay: i * 0.02 }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}

export default function VoiceResume() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [jd, setJd] = useState('');
  const [transcript, setTranscript] = useState('');
  const [matchScore, setMatchScore] = useState(0);
  const transcriptTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (transcriptTimer.current) clearInterval(transcriptTimer.current);
    };
  }, []);

  const startRecording = () => {
    if (!jd.trim()) {
      setJd(SAMPLE_JD);
    }
    setTranscript('');
    setMatchScore(0);
    setPhase('recording');
    const words = TRANSCRIPT.split(' ');
    let i = 0;
    transcriptTimer.current = setInterval(() => {
      i += 1;
      setTranscript(words.slice(0, i).join(' '));
      if (i >= words.length && transcriptTimer.current) {
        clearInterval(transcriptTimer.current);
      }
    }, 90);
  };

  const stopRecording = () => {
    if (transcriptTimer.current) clearInterval(transcriptTimer.current);
    setTranscript(TRANSCRIPT);
    setPhase('processing');
    // animate match score
    let s = 0;
    const target = 82;
    const step = () => {
      s += 4;
      setMatchScore(Math.min(s, target));
      if (s < target) setTimeout(step, 60);
      else setPhase('done');
    };
    setTimeout(step, 700);
  };

  const reset = () => {
    setPhase('idle');
    setTranscript('');
    setMatchScore(0);
  };

  return (
    <section id="voice-resume" className="section-pad relative bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink-200 to-transparent" />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Mic className="h-3.5 w-3.5 text-violet-500" />
            Voice-to-Resume
          </span>
          <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-5xl">
            Your resume starts with <span className="text-gradient-violet">your voice.</span>
          </h2>
          <p className="mt-4 text-base text-ink-600 sm:text-lg">
            Speak naturally. Get a professional resume tailored to the job you want.
          </p>
        </div>

        <div className="mt-14 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.05fr_0.95fr]">
          {/* LEFT: input + recorder */}
          <div className="card-base flex flex-col gap-5 p-6 sm:p-8">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-800">
                <FileText className="h-4 w-4 text-ink-400" />
                Job description
              </label>
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste a job description here, or click record to use a sample."
                rows={4}
                className="w-full resize-none rounded-2xl border border-ink-100 bg-ink-50/50 p-4 text-sm leading-relaxed text-ink-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
              {!jd && (
                <button
                  onClick={() => setJd(SAMPLE_JD)}
                  className="mt-2 text-xs font-medium text-violet-600 hover:text-violet-700"
                >
                  Use sample job description
                </button>
              )}
            </div>

            {/* recorder card */}
            <div className="relative flex flex-col items-center rounded-2xl border border-ink-100 bg-gradient-to-b from-ink-50/60 to-white p-6">
              <div className="relative flex h-20 w-20 items-center justify-center">
                {phase === 'recording' && (
                  <>
                    <span className="absolute inset-0 animate-pulse-ring rounded-full bg-violet-400/40" />
                    <span className="absolute inset-0 animate-pulse-ring rounded-full bg-violet-400/30" style={{ animationDelay: '0.6s' }} />
                  </>
                )}
                <button
                  onClick={phase === 'recording' ? stopRecording : startRecording}
                  disabled={phase === 'processing'}
                  className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-glow transition-all active:scale-95 ${
                    phase === 'recording' ? 'bg-rose-500' : 'bg-violet-600 hover:bg-violet-500'
                  } ${phase === 'processing' ? 'opacity-60' : ''}`}
                  aria-label={phase === 'recording' ? 'Stop recording' : 'Start recording'}
                >
                  {phase === 'recording' ? <Square className="h-6 w-6" /> : <Mic className="h-7 w-7" />}
                </button>
              </div>

              <p className="mt-4 text-sm font-medium text-ink-700">
                {phase === 'idle' && 'Tap to start recording'}
                {phase === 'recording' && 'Listening… speak naturally'}
                {phase === 'processing' && 'Processing your voice…'}
                {phase === 'done' && 'Transcription complete'}
              </p>

              <div className="mt-4 w-full">
                <Waveform active={phase === 'recording'} />
              </div>

              <div className="mt-1 flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-800">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Voice input is designed around Wispr Flow-compatible speech-to-text. This
                  prototype simulates transcription in the browser — the integration is kept
                  modular so a real API can be dropped in later.
                </span>
              </div>
            </div>

            {/* transcript */}
            <div>
              <p className="mb-2 text-sm font-semibold text-ink-800">Live transcript</p>
              <div className="min-h-[88px] rounded-2xl border border-ink-100 bg-ink-50/40 p-4 text-sm leading-relaxed text-ink-700">
                {transcript || (
                  <span className="text-ink-400">Your transcribed speech will appear here…</span>
                )}
                {phase === 'recording' && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-violet-500 align-middle" />}
              </div>
            </div>
          </div>

          {/* RIGHT: results */}
          <div className="card-base flex flex-col gap-5 p-6 sm:p-8">
            {/* match score */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink-800">Job match score</p>
                <span className="font-display text-2xl font-extrabold text-gradient-violet">
                  {matchScore}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400"
                  animate={{ width: `${matchScore}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
              {phase === 'done' && (
                <p className="mt-2 text-xs text-ink-500">
                  Estimated match against the job description. Always review before applying.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  <Check className="h-3.5 w-3.5" /> Extracted skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EXTRACTED_SKILLS.map((s) => (
                    <span key={s} className="chip border-emerald-200 bg-white text-emerald-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
                  <Sparkles className="h-3.5 w-3.5" /> Missing skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MISSING_SKILLS.map((s) => (
                    <span key={s} className="chip border-amber-200 bg-white text-amber-700">
                      {s}
                    </span>
                  ))}
                  {phase !== 'done' && (
                    <span className="text-xs text-amber-600/70">Add skills to improve match</span>
                  )}
                </div>
              </div>
            </div>

            {/* resume preview */}
            <div className="flex-1">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink-800">Resume preview</p>
                <span className="chip">ATS-friendly</span>
              </div>
              <AnimatePresence>
                {phase === 'done' ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-ink-100 bg-white p-5"
                  >
                    <p className="font-display text-lg font-bold text-ink-950">{RESUME_PREVIEW.name}</p>
                    <p className="text-sm font-medium text-violet-600">{RESUME_PREVIEW.title}</p>
                    <p className="mt-0.5 text-xs text-ink-500">{RESUME_PREVIEW.contact}</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-700">{RESUME_PREVIEW.summary}</p>
                    <div className="mt-4 space-y-3">
                      {RESUME_PREVIEW.sections.map((sec) => (
                        <div key={sec.heading}>
                          <p className="text-xs font-bold uppercase tracking-wider text-ink-500">
                            {sec.heading}
                          </p>
                          <ul className="mt-1 space-y-1">
                            {sec.items.map((it) => (
                              <li key={it} className="flex gap-2 text-sm text-ink-700">
                                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                                {it}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex h-full min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 bg-ink-50/40 p-6 text-center">
                    <Wand2 className="h-7 w-7 text-ink-300" />
                    <p className="mt-3 text-sm text-ink-500">
                      Your structured, ATS-friendly resume will appear here after recording.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* actions */}
            <div className="flex flex-wrap gap-3">
              <button className="btn-violet flex-1 disabled:opacity-50" disabled={phase !== 'done'}>
                <Download className="h-4 w-4" /> Download resume
              </button>
              <button className="btn-ghost" onClick={reset} disabled={phase === 'idle'}>
                <RefreshCw className="h-4 w-4" /> Start over
              </button>
            </div>
          </div>
        </div>

        {/* workflow steps */}
        <div className="mt-16">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
            How it works
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: '01', t: 'Paste job description', d: 'Add the role you want to target.' },
              { n: '02', t: 'Record your voice', d: 'Speak about your skills, education, projects.' },
              { n: '03', t: 'AI extracts & matches', d: 'We compare your profile against the JD.' },
              { n: '04', t: 'Review & download', d: 'Edit the ATS-friendly resume, then export.' },
            ].map((s) => (
              <div key={s.n} className="card-base p-5">
                <span className="font-display text-sm font-bold text-violet-500">{s.n}</span>
                <p className="mt-2 text-sm font-semibold text-ink-900">{s.t}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
