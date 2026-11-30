import type { ReactNode } from 'react';
import { Mic, Square, RotateCcw, AlertCircle, Sparkles, Globe, CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageByCode } from '@/data/languages';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { LanguageCode, PendulumMode } from '@/types/pendulum';

interface VoiceAssistantProps {
  mode: PendulumMode;
  inputLanguage: LanguageCode;
  outputLanguage: LanguageCode;
  onInputLanguageChange: (lang: LanguageCode) => void;
  onOutputLanguageChange: (lang: LanguageCode) => void;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (text: string) => void;
  submitLabel: string;
  loading?: boolean;
  placeholder: string;
  samplePrompts?: Array<{ label: string; text: string }>;
  title?: string;
  subtitle?: string;
  /** Extra inputs rendered just above the primary action (e.g. a job description box). */
  extraContent?: ReactNode;
  /** Show the "Output" language picker (hidden for resumes, which are always English). */
  showOutputLanguage?: boolean;
}

export default function VoiceAssistant({
  mode,
  inputLanguage,
  outputLanguage,
  onInputLanguageChange,
  onOutputLanguageChange,
  value,
  onChange,
  onSubmit,
  submitLabel,
  loading = false,
  placeholder,
  samplePrompts = [],
  title = 'Speak naturally or type below',
  subtitle,
  extraContent,
  showOutputLanguage = true,
}: VoiceAssistantProps) {
  const isCareer = mode === 'career';

  const {
    status,
    interimText,
    errorMessage,
    levels,
    browserHasSpeechApi,
    isLanguageVoiceEnabled,
    isVoiceAvailableFor,
    engine,
    setText,
    startListening,
    stopListening,
    clearText,
  } = useVoiceAssistant({
    inputLanguage,
    mode,
    initialText: value,
    onTranscriptChange: onChange,
  });

  const inputLangObj = getLanguageByCode(inputLanguage);
  const isListening = status === 'listening';
  const isRequesting = status === 'requesting-permission';
  const isTranscribing = status === 'transcribing';
  const micBlocked = isRequesting || isTranscribing || !isLanguageVoiceEnabled;

  const handleManualEdit = (next: string) => {
    setText(next);
    onChange(next);
  };

  return (
    <div className="card-base flex flex-col gap-5 p-6 sm:p-7">
      {/* Header + Separate Input / Output Language Selectors */}
      {/* Title on its own row; language selectors on the row below (avoids a cramped title column). */}
      <div className="flex flex-col gap-3 border-b border-ink-100 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-ink-900">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-ink-600 text-pretty">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-700">
            <Globe className="h-3.5 w-3.5 text-ink-600" />
            <span className="text-ink-600">Speak:</span>
            <select
              aria-label="Input speech language"
              value={inputLanguage}
              onChange={(e) => onInputLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent font-semibold text-ink-900 outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} {isVoiceAvailableFor(l.code) ? '' : '(Text only)'}
                </option>
              ))}
            </select>
          </label>

          {showOutputLanguage && (
          <label className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-700">
            <span className="text-ink-600">Output:</span>
            <select
              aria-label="Output language"
              value={outputLanguage}
              onChange={(e) => onOutputLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent font-semibold text-ink-900 outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          )}
        </div>
      </div>

      {/* Microphone & Live Waveform Band (flat, no nested border-box card) */}
      <div className="flex flex-col items-center rounded-2xl bg-ink-50/75 px-5 py-5">
        <div className="relative flex h-20 w-20 items-center justify-center">
          {isListening && (
            <>
              <span
                className={`absolute inset-0 animate-pulse-ring rounded-full ${
                  isCareer ? 'bg-violet-500/35' : 'bg-tealbrand-500/35'
                }`}
              />
              <span
                className={`absolute inset-0 animate-pulse-ring rounded-full ${
                  isCareer ? 'bg-violet-500/25' : 'bg-tealbrand-500/25'
                }`}
                style={{ animationDelay: '0.6s' }}
              />
            </>
          )}
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            disabled={micBlocked}
            className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md transition-all active:scale-95 ${
              isListening
                ? 'bg-rose-600'
                : isCareer
                ? 'bg-violet-600 hover:bg-violet-700'
                : 'bg-tealbrand-600 hover:bg-tealbrand-700'
            } ${micBlocked ? 'cursor-not-allowed opacity-60' : ''}`}
            aria-label={isListening ? 'Stop voice recording' : 'Start voice recording'}
          >
            {isListening ? <Square className="h-6 w-6" /> : <Mic className="h-7 w-7" />}
          </button>
        </div>

        <p className="mt-3 text-sm font-semibold text-ink-900">
          {isRequesting && 'Requesting microphone permission…'}
          {isListening && `Listening in ${inputLangObj.name}… speak naturally`}
          {isTranscribing && 'Transcribing with Wispr Flow…'}
          {status === 'idle' &&
            (isLanguageVoiceEnabled
              ? `Tap mic to speak in ${inputLangObj.name}`
              : `${inputLangObj.name} voice recognition is unavailable in this browser — type below`)}
          {status === 'stopped' && 'Recording paused — edit your text or tap mic to add more'}
          {status === 'error' && 'Voice capture unavailable — use editable text input below'}
        </p>

        {/* Live audio-reactive waveform */}
        <div className="mt-4 flex h-12 w-full items-center justify-center gap-1" aria-hidden="true">
          {levels.map((lvl, idx) => (
            <span
              key={idx}
              style={{ height: `${isListening ? lvl : 5}px` }}
              className={`w-1 rounded-full transition-all duration-100 ${
                isListening
                  ? isCareer
                    ? 'bg-violet-600'
                    : 'bg-tealbrand-600'
                  : 'bg-ink-200'
              }`}
            />
          ))}
        </div>

        {/* Honest browser speech support note (>=12px text-xs, >=4.5:1 contrast) */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
          {engine === 'wispr' ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Powered by Wispr Flow · {inputLangObj.name}
              {browserHasSpeechApi ? ' · browser fallback ready' : ''}
            </span>
          ) : isLanguageVoiceEnabled ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Browser speech recognition ready for {inputLangObj.name} ({inputLangObj.bcp47})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-amber-800">
              <AlertCircle className="h-3.5 w-3.5" />
              {browserHasSpeechApi
                ? `${inputLangObj.name} uses text mode in this browser`
                : 'Web Speech API not detected — text input fallback active'}
            </span>
          )}
        </div>

        {errorMessage && (
          <div className="mt-3 flex w-full items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Editable Transcript / Text Fallback */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-ink-600">
            Spoken transcript &amp; text fallback (editable)
          </label>
          {value && (
            <button
              type="button"
              onClick={clearText}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-ink-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry / Clear
            </button>
          )}
        </div>
        <textarea
          value={interimText ? `${value}${value ? ' ' : ''}${interimText}` : value}
          onChange={(e) => handleManualEdit(e.target.value)}
          rows={4}
          placeholder={placeholder}
          className={`w-full resize-y rounded-2xl border border-ink-200 bg-white p-4 text-sm leading-relaxed text-ink-900 outline-none transition focus:ring-4 ${
            isCareer
              ? 'focus:border-violet-500 focus:ring-violet-100'
              : 'focus:border-tealbrand-600 focus:ring-tealbrand-100'
          }`}
        />
      </div>

      {/* Sample Chips */}
      {samplePrompts.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-600">
            Or insert a sample phrase
          </p>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => handleManualEdit(s.text)}
                className={`chip cursor-pointer hover:border-ink-300 ${
                  value === s.text
                    ? isCareer
                      ? 'chip-active'
                      : 'chip-active-teal'
                    : ''
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {extraContent}

      {/* Primary Action */}
      <button
        type="button"
        disabled={loading || !value.trim()}
        onClick={() => onSubmit(value)}
        className={`w-full ${isCareer ? 'btn-violet' : 'btn-teal'} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <Sparkles className="h-4 w-4" />
        {loading ? 'Understanding your input…' : submitLabel}
      </button>
    </div>
  );
}
