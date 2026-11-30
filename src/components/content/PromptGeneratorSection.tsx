import { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Minimize2,
  Languages,
  Mic,
  Sparkles,
} from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { SUPPORTED_LANGUAGES } from '@/data/languages';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import type { PromptLanguage } from '@/services/contentApi';
import RecommendedToolsStrip from '@/components/content/RecommendedToolsStrip';

export default function PromptGeneratorSection() {
  const {
    inputLanguage,
    contentPromptLanguage,
    structuredPrompt,
    promptLoading,
    rebuildPrompt,
    updatePromptTextManually,
    recommendedTools,
  } = usePendulum();

  const [copied, setCopied] = useState(false);
  const [followUpNote, setFollowUpNote] = useState('');

  const {
    status,
    isLanguageVoiceEnabled,
    startListening,
    stopListening,
    setText,
  } = useVoiceAssistant({
    inputLanguage,
    mode: 'content',
    initialText: followUpNote,
    onTranscriptChange: setFollowUpNote,
  });

  const isListening = status === 'listening';
  const isTranscribing = status === 'transcribing';

  const handleCopy = async () => {
    if (!structuredPrompt?.assembledText) return;
    try {
      await navigator.clipboard.writeText(structuredPrompt.assembledText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = structuredPrompt.assembledText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTranslate = async (langCode: PromptLanguage) => {
    await rebuildPrompt({ overrideOutputLang: langCode });
  };

  const handleVoiceRefine = async () => {
    if (!followUpNote.trim()) return;
    await rebuildPrompt({ refinementNote: followUpNote });
    setFollowUpNote('');
    setText('');
  };

  return (
    <section id="prompt-generator" className="section-pad relative bg-white">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Your idea, translated into an{' '}
            <span className="text-tealbrand-600">effective AI prompt.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Copy, edit, simplify, translate, or refine your structured prompt with a quick voice
            follow-up before pasting it into your chosen AI tool.
          </p>
        </div>

        {structuredPrompt ? (
          <div className="mt-12 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Left: Structured Prompt Anatomy (flattened) */}
            <div className="card-base p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <h3 className="font-display text-lg font-bold text-ink-900">
                  Prompt Structure
                </h3>
                <span className="chip border-tealbrand-200 bg-tealbrand-50 text-tealbrand-800">
                  {structuredPrompt.languageLabel}
                </span>
              </div>

              <div className="divide-y divide-ink-100">
                {[
                  { label: 'Role / Context', value: structuredPrompt.roleOrContext },
                  { label: 'Main Objective', value: structuredPrompt.mainObjective },
                  { label: 'Target Audience', value: structuredPrompt.targetAudience },
                  { label: 'Style & Format', value: structuredPrompt.styleAndFormat },
                  { label: 'Desired Output', value: structuredPrompt.desiredOutput },
                ].map((block) => (
                  <div key={block.label} className="py-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-tealbrand-700">
                      {block.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-800">{block.value}</p>
                  </div>
                ))}

                <div className="pt-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-tealbrand-700">
                    Important Requirements
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {structuredPrompt.importantRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-ink-800">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-tealbrand-600" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Editable Ready-to-Use Prompt & Actions */}
            <div className="card-base flex flex-col justify-between gap-5 p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-ink-900">
                    Ready-to-Use Prompt (Editable)
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="btn-teal !px-4 !py-2 !text-xs"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied!' : 'Copy Prompt'}
                  </button>
                </div>

                {/* Action Toolbar: Regenerate, Simplify, Translate */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={promptLoading}
                    onClick={() => rebuildPrompt({ regenerate: true })}
                    className="btn-ghost !px-3.5 !py-2 !text-xs"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${promptLoading ? 'animate-spin' : ''}`} />
                    Regenerate
                  </button>

                  <button
                    type="button"
                    disabled={promptLoading}
                    onClick={() => rebuildPrompt({ simplify: !structuredPrompt.isSimplified })}
                    className={`btn-ghost !px-3.5 !py-2 !text-xs ${
                      structuredPrompt.isSimplified
                        ? 'border-tealbrand-400 bg-tealbrand-50 text-tealbrand-800'
                        : ''
                    }`}
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    {structuredPrompt.isSimplified ? 'Full Prompt' : 'Simplify Prompt'}
                  </button>

                  <label className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-800">
                    <Languages className="h-3.5 w-3.5 text-tealbrand-600" />
                    <span>Translate:</span>
                    <select
                      aria-label="Language of the prompt"
                      value={contentPromptLanguage}
                      disabled={promptLoading}
                      onChange={(e) => handleTranslate(e.target.value as PromptLanguage)}
                      className="bg-transparent outline-none"
                    >
                      <option value="auto">Auto (best for the tool)</option>
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Editable Prompt Textarea */}
                <textarea
                  aria-label="Generated AI prompt"
                  value={structuredPrompt.assembledText}
                  onChange={(e) => updatePromptTextManually(e.target.value)}
                  rows={9}
                  className="mt-4 w-full rounded-2xl border border-ink-200 bg-ink-50/70 p-4 font-mono text-xs leading-relaxed text-ink-900 outline-none transition focus:border-tealbrand-600 focus:bg-white focus:ring-4 focus:ring-tealbrand-100"
                />

                {structuredPrompt.explanationInUserLanguage && (
                  <p className="mt-3 rounded-xl bg-tealbrand-50/60 px-3.5 py-2.5 text-sm leading-relaxed text-ink-800">
                    {structuredPrompt.explanationInUserLanguage}
                  </p>
                )}

                {/* Tools to use for this idea */}
                <RecommendedToolsStrip tools={recommendedTools} />
              </div>

              {/* Improve Prompt Through Voice Follow-up */}
              <div className="rounded-2xl bg-tealbrand-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-tealbrand-800">
                    Improve prompt with a voice or text follow-up
                  </p>
                  <button
                    type="button"
                    onClick={isListening ? stopListening : startListening}
                    disabled={!isLanguageVoiceEnabled || isTranscribing}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isListening
                        ? 'bg-rose-600 text-white'
                        : 'bg-white text-tealbrand-800 border border-tealbrand-200 hover:bg-tealbrand-50'
                    } disabled:opacity-50`}
                  >
                    <Mic className="h-3 w-3" />
                    {isListening ? 'Stop' : isTranscribing ? 'Transcribing…' : 'Speak'}
                  </button>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={followUpNote}
                    onChange={(e) => {
                      setFollowUpNote(e.target.value);
                      setText(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleVoiceRefine();
                      }
                    }}
                    placeholder='e.g., "Make it friendly for high school students and add a 3-scene storyboard"'
                    className="flex-1 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 outline-none focus:border-tealbrand-600"
                  />
                  <button
                    type="button"
                    disabled={!followUpNote.trim() || promptLoading}
                    onClick={handleVoiceRefine}
                    className="btn-teal !rounded-xl !px-4 !py-2 !text-xs disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Refine
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
