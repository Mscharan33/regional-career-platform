import {
  ArrowUpRight,
  AudioLines,
  Box,
  Clapperboard,
  Code2,
  Globe,
  ImageIcon,
  Palette,
  PenLine,
  Presentation,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { AIToolCategory, AIToolRecommendation } from '@/types/pendulum';

/** Small icon per tool category, so users can scan "what each tool is for" at a glance. */
const CATEGORY_ICON: Record<AIToolCategory, LucideIcon> = {
  'AI Image Generation': ImageIcon,
  'AI Video Generation': Clapperboard,
  'AI Presentation Creation': Presentation,
  'AI Website Building': Globe,
  'AI Coding': Code2,
  'AI Voice and Audio': AudioLines,
  'AI Writing': PenLine,
  'AI Design': Palette,
  'AI Animation': Box,
};

/** "Tools to use for this idea" — shown under the ready-to-use prompt. */
export default function RecommendedToolsStrip({ tools }: { tools: AIToolRecommendation[] }) {
  if (tools.length === 0) return null;

  return (
    <div className="mt-4 border-t border-ink-100 pt-4">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-tealbrand-800">
        <Wrench className="h-3.5 w-3.5" />
        Tools to use for this idea
      </p>
      <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {tools.slice(0, 6).map(({ tool, whyRecommended }, i) => {
          const Icon = CATEGORY_ICON[tool.category] ?? Wrench;
          return (
            <li key={tool.id}>
              <a
                href={tool.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={whyRecommended}
                className="group flex h-full items-start gap-2.5 rounded-xl border border-ink-100 bg-white p-2.5 transition hover:border-tealbrand-300 hover:bg-tealbrand-50/40"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tealbrand-50 text-tealbrand-700 group-hover:bg-tealbrand-600 group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-semibold text-ink-900">
                    <span className="text-[11px] font-bold text-tealbrand-700">{i + 1}.</span>
                    {tool.name}
                    <ArrowUpRight className="h-3 w-3 text-ink-400 group-hover:text-tealbrand-700" />
                  </span>
                  <span className="block text-[11px] font-medium text-ink-500">
                    {tool.category.replace(/^AI /, '')}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-ink-600">
                    {whyRecommended}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
