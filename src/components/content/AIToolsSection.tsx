import { useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { AI_TOOL_CATEGORIES, AI_TOOLS_CATALOG } from '@/data/aiTools';
import { AIToolCategory } from '@/types/pendulum';

export default function AIToolsSection() {
  const { recommendedTools, ideaAnalysis } = usePendulum();
  const [selectedCategory, setSelectedCategory] = useState<AIToolCategory | 'Recommended'>(
    'Recommended'
  );

  const displayedCatalog =
    selectedCategory === 'Recommended'
      ? null
      : AI_TOOLS_CATALOG.filter((t) => t.category === selectedCategory);

  return (
    <section id="ai-tools" className="section-pad relative bg-ink-50 scroll-mt-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            The right AI tools for{' '}
            <span className="text-tealbrand-600">what you want to build.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            {ideaAnalysis
              ? `Matched to your idea (${ideaAnalysis.whatToCreate}). Explore each tool's purpose and visit its official site when you are ready.`
              : 'Browse curated AI tools organized by creative and technical task.'}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('Recommended')}
            className={`chip cursor-pointer ${
              selectedCategory === 'Recommended' ? 'chip-active-teal' : ''
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Recommended for Your Idea
          </button>
          {AI_TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`chip cursor-pointer ${
                selectedCategory === cat ? 'chip-active-teal' : ''
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tool Cards (flattened) */}
        {selectedCategory === 'Recommended' ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedTools.map(({ tool, whyRecommended }) => (
              <article
                key={tool.id}
                className="card-base flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div>
                  <span className="chip border-tealbrand-200 bg-tealbrand-50 text-tealbrand-800">
                    {tool.category}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink-900">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{tool.whatItDoes}</p>
                  <div className="mt-4 border-t border-ink-100 pt-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-tealbrand-700">
                      Why Pendulum recommends it
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-700">{whyRecommended}</p>
                  </div>
                </div>

                <div className="mt-5 border-t border-ink-100 pt-4">
                  <a
                    href={tool.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-tealbrand-600"
                  >
                    Visit Official Site
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedCatalog?.map((tool) => (
              <article
                key={tool.id}
                className="card-base flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div>
                  <span className="chip border-tealbrand-200 bg-tealbrand-50 text-tealbrand-800">
                    {tool.category}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink-900">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{tool.whatItDoes}</p>
                  <p className="mt-3 text-xs text-ink-600">
                    <span className="font-semibold text-ink-800">Best for:</span> {tool.bestFor}
                  </p>
                </div>

                <div className="mt-5 border-t border-ink-100 pt-4">
                  <a
                    href={tool.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-tealbrand-600"
                  >
                    Visit Official Site
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
