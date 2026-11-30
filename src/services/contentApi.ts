import { apiFetch } from '@/lib/api';
import { AI_TOOLS_CATALOG } from '@/data/aiTools';
import type {
  AIToolRecommendation,
  IdeaAnalysis,
  LanguageCode,
  StructuredPrompt,
} from '@/types/pendulum';

/** Client for the Gemini-backed Voice-with-Content endpoint (server/routes/content.ts). */

export type PromptLanguage = LanguageCode | 'auto';

interface ContentAiResponse {
  analysis: IdeaAnalysis;
  structuredPrompt: StructuredPrompt;
  recommendedTools: Array<{ toolId: string; whyRecommended: string }>;
  engine: { provider: string; model: string; latencyMs: number };
}

export interface ContentAiResult {
  analysis: IdeaAnalysis;
  structuredPrompt: StructuredPrompt;
  recommendedTools: AIToolRecommendation[];
  model: string;
}

// Only the facts the AI may use about each tool (it must not invent features or pricing).
const TOOL_CATALOG_FOR_AI = AI_TOOLS_CATALOG.map(({ id, name, category, whatItDoes, bestFor }) => ({
  id,
  name,
  category,
  whatItDoes,
  bestFor,
}));

export async function generateContentWithAI(input: {
  idea: string;
  inputLanguage: LanguageCode;
  promptLanguage: PromptLanguage;
  followUpAnswers?: Record<string, string>;
  simplify?: boolean;
  regenerate?: boolean;
  refinementNote?: string;
}): Promise<ContentAiResult> {
  const res = await apiFetch<ContentAiResponse>('/api/content/prompt', {
    method: 'POST',
    body: JSON.stringify({
      idea: input.idea,
      inputLanguage: input.inputLanguage,
      followUpAnswers: input.followUpAnswers ?? {},
      options: {
        promptLanguage: input.promptLanguage === 'auto' ? undefined : input.promptLanguage,
        simplify: !!input.simplify,
        regenerate: !!input.regenerate,
        refinementNote: input.refinementNote ?? '',
      },
      toolCatalog: TOOL_CATALOG_FOR_AI,
    }),
    timeoutMs: 75_000,
  });

  const byId = new Map(AI_TOOLS_CATALOG.map((t) => [t.id, t]));
  const recommendedTools = res.recommendedTools
    .map((r) => {
      const tool = byId.get(r.toolId);
      return tool ? { tool, whyRecommended: r.whyRecommended || tool.bestFor } : null;
    })
    .filter((r): r is AIToolRecommendation => r !== null);

  return {
    analysis: res.analysis,
    structuredPrompt: res.structuredPrompt,
    recommendedTools,
    model: res.engine.model,
  };
}
