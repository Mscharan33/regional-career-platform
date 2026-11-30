import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

/**
 * Loads a Markdown skill from /skills/<name> into one system-prompt string for the LLM.
 * Order: SKILL.md (frontmatter stripped) → references/**\/*.md → examples/*.md.
 * SOURCES.md is attribution for humans and is not sent to the model.
 *
 * Used from Phase 2:
 *   - "resume-making"  → /api/career/*
 *   - "prompt-making"  → /api/content/*  (pass `categories` to include only the relevant guides)
 */

const SKILLS_DIR = fileURLToPath(new URL('../../skills', import.meta.url));
const cache = new Map<string, string>();

function stripFrontmatter(md: string): string {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
}

/** All .md files under `dir`, recursively, as paths relative to `dir` (forward slashes), sorted. */
function listMarkdown(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (current: string) => {
    for (const entry of readdirSync(current).sort()) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry.endsWith('.md')) out.push(relative(dir, full).split(sep).join('/'));
    }
  };
  walk(dir);
  // Top-level files first, then sub-folders (e.g. references/*.md before references/categories/*.md).
  return out.sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
}

export interface LoadSkillOptions {
  /** Include worked examples (more tokens, better consistency). Default true. */
  includeExamples?: boolean;
  /**
   * Only include these files from references/categories/ (file names without .md,
   * e.g. ["video", "voice-audio"]). Omit to include every category guide.
   */
  categories?: string[];
}

export function loadSkill(name: string, opts: LoadSkillOptions = {}): string {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid skill name: ${name}`);
  const includeExamples = opts.includeExamples ?? true;
  const categories = opts.categories?.map((c) => c.toLowerCase()).sort();
  if (categories?.some((c) => !/^[a-z0-9-]+$/.test(c))) throw new Error('Invalid category name');

  const key = `${name}:${includeExamples}:${categories?.join(',') ?? '*'}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const root = join(SKILLS_DIR, name);
  const skillFile = join(root, 'SKILL.md');
  if (!existsSync(skillFile)) throw new Error(`Skill not found: ${name}`);

  const read = (base: string, rel: string) =>
    `<!-- ${rel} -->\n${readFileSync(join(base, rel), 'utf8').trim()}`;

  const refsDir = join(root, 'references');
  const refs = listMarkdown(refsDir).filter((rel) => {
    if (!categories || !rel.startsWith('categories/')) return true;
    return categories.includes(rel.slice('categories/'.length, -'.md'.length));
  });

  const examplesDir = join(root, 'examples');
  const parts = [
    stripFrontmatter(readFileSync(skillFile, 'utf8')),
    ...refs.map((rel) => read(refsDir, rel)),
    ...(includeExamples ? listMarkdown(examplesDir).map((rel) => read(examplesDir, rel)) : []),
  ];

  const text = parts.join('\n\n---\n\n');
  cache.set(key, text);
  return text;
}

export function listSkills(): string[] {
  if (!existsSync(SKILLS_DIR)) return [];
  return readdirSync(SKILLS_DIR).filter((d) => existsSync(join(SKILLS_DIR, d, 'SKILL.md')));
}

/** Maps the app's AIToolCategory to the prompt-making category guide file. */
export const PROMPT_CATEGORY_GUIDES: Record<string, string> = {
  'AI Image Generation': 'image',
  'AI Video Generation': 'video',
  'AI Presentation Creation': 'presentation',
  'AI Website Building': 'website',
  'AI Coding': 'coding',
  'AI Voice and Audio': 'voice-audio',
  'AI Writing': 'writing',
  'AI Design': 'design',
  'AI Animation': 'animation',
};
