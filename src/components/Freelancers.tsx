import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Star,
  Briefcase,
  Globe,
  Search,
  ArrowRight,
  X,
  FolderKanban,
} from 'lucide-react';
import {
  freelancers,
  freelancerCategories,
  languages,
  type Freelancer,
  type Language,
  type FreelancerCategory,
} from '@/data/freelancers';

function FreelancerCard({ f }: { f: Freelancer }) {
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
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${f.avatarColor} text-base font-bold text-white shadow-sm`}
        >
          {f.initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-bold text-ink-950">{f.name}</h3>
          <p className="truncate text-sm text-ink-500">{f.category}</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-ink-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-ink-700">{f.rating}</span>
            <span className="text-ink-300">·</span>
            <span>{f.projects} projects</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <span className="chip border-violet-200 bg-violet-50 text-violet-700">
          <Globe className="h-3 w-3" /> {f.language}
        </span>
        <span className="chip">
          <MapPin className="h-3 w-3" /> {f.location}
        </span>
        <span className="chip">
          <Briefcase className="h-3 w-3" /> {f.experience}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-600">{f.bio}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {f.skills.map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4">
        <div>
          <p className="font-display text-base font-extrabold text-ink-950">{f.pricing}</p>
          <p className="text-[11px] text-ink-400">Project or hourly</p>
        </div>
        <button className="group/btn inline-flex items-center gap-1 rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500">
          Hire
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
        </button>
      </div>
    </motion.article>
  );
}

export default function Freelancers() {
  const [lang, setLang] = useState<Language | 'All'>('All');
  const [cat, setCat] = useState<FreelancerCategory | 'All'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return freelancers.filter((f) => {
      if (lang !== 'All' && f.language !== lang) return false;
      if (cat !== 'All' && f.category !== cat) return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !f.name.toLowerCase().includes(q) &&
          !f.skills.join(' ').toLowerCase().includes(q) &&
          !f.category.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [lang, cat, query]);

  const clearAll = () => {
    setLang('All');
    setCat('All');
    setQuery('');
  };

  const hasFilters = lang !== 'All' || cat !== 'All' || query !== '';

  return (
    <section id="freelancers" className="section-pad relative bg-white">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Globe className="h-3.5 w-3.5 text-violet-500" />
            Regional Marketplace
          </span>
          <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-5xl">
            Find talent that speaks <span className="text-gradient-violet">your language.</span>
          </h2>
          <p className="mt-4 text-base text-ink-600 sm:text-lg">
            Discover skilled freelancers from your own language and regional community.
          </p>
        </div>

        {/* language pills */}
        <div className="mt-10">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
            Filter by language
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {(['All', ...languages] as (Language | 'All')[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`chip ${lang === l ? 'chip-active' : ''}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* category pills + search */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['All', ...freelancerCategories] as (FreelancerCategory | 'All')[]).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`chip ${cat === c ? 'chip-active' : ''}`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or skill…"
              className="w-full rounded-full border border-ink-200 bg-white py-2.5 pl-11 pr-4 text-sm text-ink-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </div>
        </div>

        {/* results */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-ink-500">
            <span className="font-semibold text-ink-900">{filtered.length}</span> freelancer
            {filtered.length !== 1 ? 's' : ''}
          </p>
          {hasFilters && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <motion.div layout className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((f) => (
                <FreelancerCard key={f.id} f={f} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-ink-50/40 p-12 text-center">
            <FolderKanban className="h-8 w-8 text-ink-300" />
            <p className="mt-3 text-sm font-medium text-ink-700">
              No freelancers match your filters yet.
            </p>
            <button onClick={clearAll} className="mt-3 text-sm font-semibold text-violet-600">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
