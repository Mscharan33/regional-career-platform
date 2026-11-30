import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Keyboard, Languages, Mic } from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageByCode } from '@/data/languages';
import type { LanguageCode } from '@/types/pendulum';

interface LanguagePickerProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  /** Whether the mic works for a language on this device (else it is shown as typing only). */
  isVoiceAvailable?: (code: LanguageCode) => boolean;
  label?: string;
  accent?: 'violet' | 'teal';
}

/**
 * Language dropdown that shows each language in its own script, marks which ones work by voice
 * on this device, and is fully keyboard accessible (listbox pattern).
 */
export default function LanguagePicker({
  value,
  onChange,
  isVoiceAvailable = () => true,
  label = 'Speak',
  accent = 'violet',
}: LanguagePickerProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() =>
    Math.max(0, SUPPORTED_LANGUAGES.findIndex((l) => l.code === value))
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = getLanguageByCode(value);

  const tone =
    accent === 'violet'
      ? {
          icon: 'text-violet-600',
          ring: 'focus-visible:ring-violet-200 hover:border-violet-300',
          selected: 'bg-violet-50 text-violet-900',
          check: 'text-violet-600',
          active: 'bg-ink-100/80',
        }
      : {
          icon: 'text-tealbrand-600',
          ring: 'focus-visible:ring-tealbrand-200 hover:border-tealbrand-300',
          selected: 'bg-tealbrand-50 text-tealbrand-900',
          check: 'text-tealbrand-600',
          active: 'bg-ink-100/80',
        };

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // On open: highlight the current language and focus the list.
  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, SUPPORTED_LANGUAGES.findIndex((l) => l.code === value)));
    listRef.current?.focus();
  }, [open, value]);

  // Keep the highlighted option in view while using the arrow keys.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (code: LanguageCode) => {
    onChange(code);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onListKey = (e: KeyboardEvent) => {
    const last = SUPPORTED_LANGUAGES.length - 1;
    if (e.key === 'ArrowDown') setActive((i) => Math.min(last, i + 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') choose(SUPPORTED_LANGUAGES[active].code);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') buttonRef.current?.focus();
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label} language: ${current.name}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm outline-none transition focus-visible:ring-4 ${tone.ring}`}
      >
        <Languages className={`h-3.5 w-3.5 ${tone.icon}`} aria-hidden="true" />
        <span className="text-ink-600">{label}:</span>
        <span className="font-semibold text-ink-900">{current.name}</span>
        {current.code !== 'en' && (
          <span className="text-ink-600">· {current.nativeName}</span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-600 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-3rem))] overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-card">
          <p className="border-b border-ink-100 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
            Choose the language you&rsquo;ll speak
          </p>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={`${label} language`}
            aria-activedescendant={`${listId}-${active}`}
            onKeyDown={onListKey}
            className="max-h-72 overflow-y-auto p-1.5 outline-none"
          >
            {SUPPORTED_LANGUAGES.map((lang, i) => {
              const selected = lang.code === value;
              const voice = isVoiceAvailable(lang.code);
              return (
                <li
                  key={lang.code}
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(lang.code)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 ${
                    selected ? tone.selected : i === active ? tone.active : ''
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-900">{lang.name}</span>
                    {lang.code !== 'en' && (
                      <span className="block text-xs text-ink-600">{lang.nativeName}</span>
                    )}
                  </span>
                  {voice ? (
                    <Mic className="h-3.5 w-3.5 shrink-0 text-ink-400" aria-label="Voice available" />
                  ) : (
                    <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-600">
                      <Keyboard className="h-3 w-3" aria-hidden="true" />
                      Type only
                    </span>
                  )}
                  <Check
                    className={`h-4 w-4 shrink-0 ${selected ? tone.check : 'invisible'}`}
                    aria-hidden="true"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
