import { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguageByCode, isBrowserSpeechRecognitionSupported } from '@/data/languages';
import { LanguageCode } from '@/types/pendulum';

export type VoiceStatus =
  | 'idle'
  | 'requesting-permission'
  | 'listening'
  | 'stopped'
  | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export interface UseVoiceAssistantOptions {
  inputLanguage: LanguageCode;
  initialText?: string;
  onTranscriptChange?: (text: string) => void;
}

const WAVE_BARS = 28;

export function useVoiceAssistant({
  inputLanguage,
  initialText = '',
  onTranscriptChange,
}: UseVoiceAssistantOptions) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [text, setTextState] = useState(initialText);
  const [interimText, setInterimText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [micPermission, setMicPermission] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [levels, setLevels] = useState<number[]>(() => Array(WAVE_BARS).fill(6));
  const [unsupportedByBrowser, setUnsupportedByBrowser] = useState<Set<LanguageCode>>(
    () => new Set()
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const finalBufferRef = useRef<string>(initialText);
  const isStoppingRef = useRef(false);

  const browserHasSpeechApi = isBrowserSpeechRecognitionSupported();
  const langOption = getLanguageByCode(inputLanguage);
  const isLanguageVoiceEnabled =
    browserHasSpeechApi &&
    langOption.speechSupported &&
    !unsupportedByBrowser.has(inputLanguage);

  const updateText = useCallback(
    (next: string) => {
      finalBufferRef.current = next;
      setTextState(next);
      onTranscriptChange?.(next);
    },
    [onTranscriptChange]
  );

  useEffect(() => {
    if (initialText !== undefined && initialText !== finalBufferRef.current) {
      finalBufferRef.current = initialText;
      setTextState(initialText);
    }
  }, [initialText]);

  const cleanupMedia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setLevels(Array(WAVE_BARS).fill(6));
  }, []);

  const stopListening = useCallback(() => {
    isStoppingRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
    cleanupMedia();
    setInterimText('');
    setStatus((prev) => (prev === 'error' ? 'error' : 'stopped'));
  }, [cleanupMedia]);

  useEffect(() => {
    return () => {
      isStoppingRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const startWaveformMonitor = useCallback((stream: MediaStream) => {
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;

      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const nextLevels = Array.from({ length: WAVE_BARS }, (_, i) => {
          const bin = data[i % data.length] ?? 0;
          return Math.max(6, Math.min(44, Math.round((bin / 255) * 42) + 4));
        });
        setLevels(nextLevels);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Waveform visualization falls back to quiet idle bars if AudioContext is restricted
    }
  }, []);

  const startListening = useCallback(async () => {
    setErrorMessage(null);

    if (!browserHasSpeechApi) {
      setStatus('error');
      setErrorMessage(
        'Browser speech recognition is unavailable here. Use the text box below to type or paste your input.'
      );
      return;
    }

    if (!isLanguageVoiceEnabled) {
      setStatus('error');
      setErrorMessage(
        `Voice recognition for ${langOption.name} is not supported by this browser's speech engine. Please type in ${langOption.name} or switch input language.`
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMessage(
        'Microphone access is not available in this browser context (HTTPS or localhost required). Please use the text input below.'
      );
      return;
    }

    setStatus('requesting-permission');
    isStoppingRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicPermission('granted');
      startWaveformMonitor(stream);
    } catch (err) {
      setMicPermission('denied');
      setStatus('error');
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          'Microphone permission was denied. Allow microphone access in your browser settings or type directly below.'
        );
      } else {
        setErrorMessage(
          'No active microphone was detected. Connect a mic or use the text input fallback below.'
        );
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      cleanupMedia();
      setStatus('error');
      setErrorMessage('Speech recognition API could not be initialized. Use text input below.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = langOption.bcp47;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let interim = '';
        let appendedFinal = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const chunk = result[0]?.transcript ?? '';
          if (result.isFinal) {
            appendedFinal += chunk + ' ';
          } else {
            interim += chunk;
          }
        }
        if (appendedFinal) {
          const combined = [finalBufferRef.current.trim(), appendedFinal.trim()]
            .filter(Boolean)
            .join(' ');
          updateText(combined);
        }
        setInterimText(interim.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'language-not-supported') {
          setUnsupportedByBrowser((prev) => new Set(prev).add(inputLanguage));
          setErrorMessage(
            `${langOption.name} speech recognition is not supported by your browser. You can still type in ${langOption.name} below.`
          );
          setStatus('error');
          cleanupMedia();
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicPermission('denied');
          setErrorMessage('Microphone or speech service permission was blocked.');
          setStatus('error');
          cleanupMedia();
          return;
        }
        if (event.error === 'no-speech') {
          setErrorMessage('No speech was detected. Try speaking closer to the mic or type below.');
          return;
        }
        if (event.error !== 'aborted') {
          setErrorMessage(`Speech recognition stopped (${event.error}). You can edit or type below.`);
          setStatus('error');
          cleanupMedia();
        }
      };

      recognition.onend = () => {
        setInterimText('');
        if (!isStoppingRef.current) {
          cleanupMedia();
          setStatus('stopped');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setStatus('listening');
    } catch {
      cleanupMedia();
      setStatus('error');
      setErrorMessage('Could not start speech recognition. Please use the text input below.');
    }
  }, [
    browserHasSpeechApi,
    cleanupMedia,
    inputLanguage,
    isLanguageVoiceEnabled,
    langOption.bcp47,
    langOption.name,
    startWaveformMonitor,
    updateText,
  ]);

  const clearText = useCallback(() => {
    setErrorMessage(null);
    setInterimText('');
    updateText('');
    if (status !== 'listening') {
      setStatus('idle');
    }
  }, [status, updateText]);

  return {
    status,
    text,
    interimText,
    errorMessage,
    micPermission,
    levels,
    browserHasSpeechApi,
    isLanguageVoiceEnabled,
    unsupportedByBrowser,
    setText: updateText,
    startListening,
    stopListening,
    clearText,
  };
}
