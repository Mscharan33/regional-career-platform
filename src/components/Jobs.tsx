import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Clock,
  Search,
  X,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  jobs,
  jobCategories,
  type Job,
  type JobCategory,
  type WorkMode,
} from '@/data/jobs';

const workModes: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];
const expBuckets = ['0–1 yrs', '1–3 yrs', '3–5 yrs', '5+ yrs'];

function expMatches(bucket: string, job: Job) {
  const y = job.expYears;
  if (bucket === '0–1 yrs') return y <= 1;
  if (bucket === '1–3 yrs') return y >= 1 && y <= 3;
  if (bucket === '3–5 yrs') return y > 3 && y <= 5;
  if (bucket === '5+ yrs') return y > 5;
  return false;
}

function JobCard({ job }: { job: Job }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35 }}
      className="card-base group flex flex-col p-5 hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${job.logoColor} text-sm font-bold text-white shadow-sm`}
        >
          {job.logo}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-bold text-ink-950">{job.title}</h3>
          <p className="text-sm text-ink-500">{job.company}</p>
        </div>
        <span className="chip shrink-0">{job.posted}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-600">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-ink-400" /> {job.location}
        </span>
        <span className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5 text-ink-400" /> {job.experience}
        </span>
        <span className="flex items-center gap-1.5">
          <IndianRupee className="h-3.5 w-3.5 text-ink-400" /> {job.salary}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-ink-400" /> {job.employment}
        </span>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-600">{job.description}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.tags.slice(0, 4).map((t) => (
          <span key={t} className="chip">{t}</span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4">
        <span className="text-xs font-medium text-ink-500">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 align-middle" />
          {job.workMode} · {job.category}
        </span>
        <button className="group/btn inline-flex items-center gap-1 rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-600">
          Apply
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
        </button>
      </div>
    </motion.article>
  );
}

export default function Jobs() {
  const [activeCat, setActiveCat] = useState<JobCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [work, setWork] = useState<Set<WorkMode>>(new Set());
  const [exp, setExp] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const toggle = <T,>(set: Set<T>, val: T, fn: (s: Set<T>) => void) => {
    const next = new Set(set);
    if (next.has(val)) {
      next.delete(val);
    } else {
      next.add(val);
    }
    fn(next);
  };

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (activeCat !== 'All' && j.category !== activeCat) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !j.title.toLowerCase().includes(q) &&
          !j.company.toLowerCase().includes(q) &&
          !j.tags.join(' ').toLowerCase().includes(q)
        )
          return false;
      }
      if (work.size > 0 && !work.has(j.workMode)) return false;
      if (exp.size > 0 && ![...exp].some((b) => expMatches(b, j))) return false;
      return true;
    });
  }, [activeCat, query, work, exp]);

  const clearAll = () => {
    setActiveCat('All');
    setQuery('');
    setWork(new Set());
    setExp(new Set());
  };

  const activeFilterCount = work.size + exp.size;

  return (
    <section id="jobs" className="section-pad relative bg-gradient-to-b from-white to-ink-50/40">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Briefcase className="h-3.5 w-3.5 text-violet-500" />
            Curated Opportunities
          </span>
          <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-5xl">
            Not just mass hiring.
            <br />
            <span className="text-gradient-violet">Discover opportunities that matter.</span>
          </h2>
          <p className="mt-4 text-base text-ink-600 sm:text-lg">
            We surface startups, growing companies, and lesser-known roles alongside
            freshers and experienced positions — prioritised by quality, not volume.
          </p>
        </div>

        {/* category pills */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {(['All', ...jobCategories] as (JobCategory | 'All')[]).map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={`chip ${activeCat === c ? 'chip-active' : ''}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* search + filter toggle */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role, company, or skill…"
              className="w-full rounded-full border border-ink-200 bg-white py-3 pl-11 pr-4 text-sm text-ink-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`btn-ghost ${showFilters ? 'border-violet-300 text-violet-700' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 rounded-full bg-violet-600 px-1.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* filters panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 grid gap-5 rounded-3xl border border-ink-100 bg-white p-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Work mode</p>
                  <div className="flex flex-wrap gap-2">
                    {workModes.map((m) => (
                      <button
                        key={m}
                        onClick={() => toggle(work, m, setWork)}
                        className={`chip ${work.has(m) ? 'chip-active' : ''}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Experience</p>
                  <div className="flex flex-wrap gap-2">
                    {expBuckets.map((b) => (
                      <button
                        key={b}
                        onClick={() => toggle(exp, b, setExp)}
                        className={`chip ${exp.has(b) ? 'chip-active' : ''}`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAll}
                    className="flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700 sm:col-span-2"
                  >
                    <X className="h-3.5 w-3.5" /> Clear all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* results */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-ink-500">
            <span className="font-semibold text-ink-900">{filtered.length}</span> opportunity
            {filtered.length !== 1 ? 's' : ''}
          </p>
        </div>

        {filtered.length > 0 ? (
          <motion.div layout className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-white p-12 text-center">
            <Search className="h-8 w-8 text-ink-300" />
            <p className="mt-3 text-sm font-medium text-ink-700">No opportunities match your filters.</p>
            <button onClick={clearAll} className="mt-3 text-sm font-semibold text-violet-600">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
