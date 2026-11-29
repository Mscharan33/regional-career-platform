import { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguageByCode, isBrowserSpeechRecognitionSupported } from '@/data/languages';
import { LanguageCode, PendulumMode } from '@/types/pendulum';
import { canCapturePcm, startPcmCapture, type PcmCapture } from '@/services/voice/audioCapture';
import {
  WisprStreamSession,
  finalizeRecording,
  getVoiceCapabilities,
  type VoiceCapabilities,
} from '@/services/voice/wisprClient';

/**
 * Voice input with three tiers, best first:
 *   1. Wispr Flow  — 16 kHz PCM streamed over WebSocket (REST fallback with the same audio)
 *   2. Browser Web Speech API — when Wispr is not configured / not available
 *   3. Editable text box — always available
 * While Wispr records, browser speech (if supported) runs alongside as a live preview only;
 * Wispr's transcript is what gets saved.
 */

export type VoiceStatus =
  | 'idle'
  | 'requesting-permission'
  | 'listening'
  | 'transcribing'
  | 'stopped'
  | 'error';

export type VoiceEngine = 'wispr' | 'browser' | 'none';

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
  /** Selects the Wispr dictionary (career terms vs AI-tool names). */
  mode?: PendulumMode;
  initialText?: string;
  onTranscriptChange?: (text: string) => void;
}

const WAVE_BARS = 28;
/** Wispr Flow accepts up to 6 minutes per request; stop a little before that. */
const MAX_RECORDING_MS = 5 * 60 * 1000 + 50 * 1000;

function joinText(a: string, b: string) {
  return [a.trim(), b.trim()].filter(Boolean).join(' ');
}

export function useVoiceAssistant({
  inputLanguage,
  mode = 'career',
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
  const [capabilities, setCapabilities] = useState<VoiceCapabilities | null>(null);
  const [lastEngine, setLastEngine] = useState<VoiceEngine | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const finalBufferRef = useRef<string>(initialText);
  const isStoppingRef = useRef(false);

  // Wispr session state
  const activeEngineRef = useRef<VoiceEngine>('none');
  const captureRef = useRef<PcmCapture | null>(null);
  const wisprSessionRef = useRef<WisprStreamSession | null>(null);
  const packetsRef = useRef<Int16Array[]>([]);
  const browserPreviewRef = useRef('');
  const autoStopRef = useRef<number | null>(null);
  const runIdRef = useRef(0);
  const stopListeningRef = useRef<() => void>(() => {});

  useEffect(() => {
    let active = true;
    getVoiceCapabilities().then((caps) => {
      if (active) setCapabilities(caps);
    });
    return () => {
      active = false;
    };
  }, []);

  const browserHasSpeechApi = isBrowserSpeechRecognitionSupported();
  const langOption = getLanguageByCode(inputLanguage);

  const isBrowserVoiceAvailableFor = useCallback(
    (code: LanguageCode) =>
      browserHasSpeechApi && getLanguageByCode(code).speechSupported && !unsupportedByBrowser.has(code),
    [browserHasSpeechApi, unsupportedByBrowser]
  );

  const isWisprAvailableFor = useCallback(
    (code: LanguageCode) =>
      Boolean(capabilities?.wispr.configured && capabilities.wispr.languages.includes(code)) &&
      canCapturePcm(),
    [capabilities]
  );

  const isVoiceAvailableFor = useCallback(
    (code: LanguageCode) => isWisprAvailableFor(code) || isBrowserVoiceAvailableFor(code),
    [isBrowserVoiceAvailableFor, isWisprAvailableFor]
  );

  const engine: VoiceEngine = isWisprAvailableFor(inputLanguage)
    ? 'wispr'
    : isBrowserVoiceAvailableFor(inputLanguage)
    ? 'browser'
    : 'none';
  const isLanguageVoiceEnabled = engine !== 'none';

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
    if (autoStopRef.current !== null) {
      window.clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (captureRef.current) {
      captureRef.current.stop();
      captureRef.current = null;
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

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    isStoppingRef.current = true;
    stopRecognition();

    if (activeEngineRef.current !== 'wispr') {
      activeEngineRef.current = 'none';
      cleanupMedia();
      setInterimText('');
      setStatus((prev) => (prev === 'error' ? 'error' : prev === 'idle' ? 'idle' : 'stopped'));
      return;
    }

    // Wispr: flush the last (zero-padded) packet before tearing down the mic.
    activeEngineRef.current = 'none';
    captureRef.current?.flush();
    cleanupMedia();

    const session = wisprSessionRef.current;
    wisprSessionRef.current = null;
    const packets = packetsRef.current;
    packetsRef.current = [];
    const preview = browserPreviewRef.current.trim();
    browserPreviewRef.current = '';
    const runId = runIdRef.current;

    setStatus('transcribing');

    void (async () => {
      let transcript = '';
      let failed = false;
      try {
        transcript = (await finalizeRecording(session, packets, inputLanguage, mode)).text;
      } catch {
        failed = true;
      }
      if (runIdRef.current !== runId) return; // A newer recording (or unmount) took over.

      setInterimText('');
      if (transcript) {
        updateText(joinText(finalBufferRef.current, transcript));
        setStatus('stopped');
      } else if (preview) {
        updateText(joinText(finalBufferRef.current, preview));
        setErrorMessage(
          failed
            ? 'Wispr Flow was unreachable, so the browser transcript was used. Please review it.'
            : 'Wispr Flow returned no text, so the browser transcript was used. Please review it.'
        );
        setStatus('stopped');
      } else if (failed) {
        setErrorMessage(
          'Could not transcribe your recording. Tap the mic to try again, or type below — your text is safe.'
        );
        setStatus('error');
      } else {
        setErrorMessage('No speech was detected. Try again closer to the mic, or type below.');
        setStatus('stopped');
      }
    })();
  }, [cleanupMedia, inputLanguage, mode, stopRecognition, updateText]);

  useEffect(() => {
    stopListeningRef.current = stopListening;
  }, [stopListening]);

  useEffect(() => {
    return () => {
      isStoppingRef.current = true;
      runIdRef.current += 1;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
      wisprSessionRef.current?.abort();
      wisprSessionRef.current = null;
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

  /** Browser speech: the main engine, or a live preview while Wispr records. */
  const startBrowserRecognition = useCallback(
    (asPreview: boolean): boolean => {
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!SpeechRec) return false;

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
            if (result.isFinal) appendedFinal += chunk + ' ';
            else interim += chunk;
          }

          if (asPreview) {
            if (appendedFinal) {
              browserPreviewRef.current = joinText(browserPreviewRef.current, appendedFinal);
            }
            setInterimText(joinText(browserPreviewRef.current, interim));
            return;
          }

          if (appendedFinal) updateText(joinText(finalBufferRef.current, appendedFinal));
          setInterimText(interim.trim());
        };

        recognition.onerror = (event) => {
          if (event.error === 'language-not-supported') {
            setUnsupportedByBrowser((prev) => new Set(prev).add(inputLanguage));
          }
          // Preview failures are silent: Wispr is still recording.
          if (asPreview) return;

          if (event.error === 'language-not-supported') {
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
          if (asPreview) return;
          setInterimText('');
          if (!isStoppingRef.current) {
            activeEngineRef.current = 'none';
            cleanupMedia();
            setStatus('stopped');
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch {
        return false;
      }
    },
    [cleanupMedia, inputLanguage, langOption.bcp47, langOption.name, updateText]
  );

  const startListening = useCallback(async () => {
    setErrorMessage(null);

    if (engine === 'none') {
      setStatus('error');
      setErrorMessage(
        browserHasSpeechApi || capabilities?.wispr.configured
          ? `Voice input for ${langOption.name} is not available here. Please type in ${langOption.name} or switch input language.`
          : 'Voice input is unavailable in this browser. Use the text box below to type or paste your input.'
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

    const runId = ++runIdRef.current;
    setStatus('requesting-permission');
    isStoppingRef.current = false;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
    } catch (err) {
      setMicPermission('denied');
      setStatus('error');
      const name = err instanceof DOMException ? err.name : '';
      setErrorMessage(
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'Microphone permission was denied. Allow microphone access in your browser settings or type directly below.'
          : 'No active microphone was detected. Connect a mic or use the text input fallback below.'
      );
      return;
    }
    if (runIdRef.current !== runId) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    streamRef.current = stream;
    setMicPermission('granted');
    startWaveformMonitor(stream);

    let chosen: VoiceEngine = engine;

    if (chosen === 'wispr') {
      packetsRef.current = [];
      browserPreviewRef.current = '';
      const session = new WisprStreamSession({
        language: inputLanguage,
        mode,
        dictionary: capabilities?.wispr.dictionary?.[mode] ?? [],
        onInterim: (t) => {
          if (runIdRef.current === runId) setInterimText(t);
        },
      });
      wisprSessionRef.current = session;
      // Connection problems are handled at stop time by the REST fallback.
      session.open().catch(() => {});

      try {
        captureRef.current = await startPcmCapture(stream, (pcm, volume) => {
          packetsRef.current.push(pcm);
          session.sendPacket(pcm, volume);
        });
      } catch {
        session.abort();
        wisprSessionRef.current = null;
        chosen = isBrowserVoiceAvailableFor(inputLanguage) ? 'browser' : 'none';
      }
    }

    if (chosen === 'none') {
      cleanupMedia();
      setStatus('error');
      setErrorMessage('Could not start audio capture. Please type your input below.');
      return;
    }

    activeEngineRef.current = chosen;
    setLastEngine(chosen);

    if (isBrowserVoiceAvailableFor(inputLanguage)) {
      const started = startBrowserRecognition(chosen === 'wispr');
      if (!started && chosen === 'browser') {
        activeEngineRef.current = 'none';
        cleanupMedia();
        setStatus('error');
        setErrorMessage('Could not start speech recognition. Please use the text input below.');
        return;
      }
    }

    autoStopRef.current = window.setTimeout(() => stopListeningRef.current(), MAX_RECORDING_MS);
    setStatus('listening');
  }, [
    browserHasSpeechApi,
    capabilities,
    cleanupMedia,
    engine,
    inputLanguage,
    isBrowserVoiceAvailableFor,
    langOption.name,
    mode,
    startBrowserRecognition,
    startWaveformMonitor,
  ]);

  const clearText = useCallback(() => {
    if (status === 'transcribing') return;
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
    isVoiceAvailableFor,
    unsupportedByBrowser,
    /** Engine that will be used for the current input language. */
    engine,
    /** Engine used for the most recent recording. */
    lastEngine,
    wisprConfigured: Boolean(capabilities?.wispr.configured),
    setText: updateText,
    startListening,
    stopListening,
    clearText,
  };
}
