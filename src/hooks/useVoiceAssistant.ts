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

/** Silent short sessions in a row before we stop listening (phones restart after each pause). */
const MAX_SILENT_RESTARTS = 6;

/** Phones/tablets: different speech-recognition behaviour and no shared microphone. */
function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    // iPadOS reports itself as a Mac with touch.
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  );
}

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
  const speechRestartsRef = useRef(0);
  const restartRecognitionRef = useRef<(asPreview: boolean) => boolean>(() => false);
  const simulatedWaveRef = useRef<number | null>(null);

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
    if (simulatedWaveRef.current !== null) {
      window.clearInterval(simulatedWaveRef.current);
      simulatedWaveRef.current = null;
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

  /** Phones: the mic belongs to speech recognition, so show a gentle "listening" animation. */
  const startSimulatedWaveform = useCallback(() => {
    if (simulatedWaveRef.current !== null) window.clearInterval(simulatedWaveRef.current);
    let t = 0;
    simulatedWaveRef.current = window.setInterval(() => {
      t += 1;
      setLevels(
        Array.from({ length: WAVE_BARS }, (_, i) =>
          Math.round(10 + 9 * (1 + Math.sin(t / 2.2 + i / 2.5)) * (0.6 + 0.4 * Math.sin(i * 1.7)))
        )
      );
    }, 120);
  }, []);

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

  /**
   * Browser speech: the main engine, or a live preview while Wispr records.
   *
   * Phones (Android Chrome, iOS Safari) behave differently from desktop:
   *  - "continuous" sessions end after short pauses and Android repeats earlier words in later
   *    results, so phones use short sessions that restart automatically until the user taps Stop;
   *  - each session's text is rebuilt from the session's results (never appended twice).
   */
  const startBrowserRecognition = useCallback(
    (asPreview: boolean): boolean => {
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!SpeechRec) return false;

      const mobile = isMobileDevice();
      // Text already in the box when this session started; this session's words go after it.
      const base = asPreview ? browserPreviewRef.current : finalBufferRef.current;
      let fatal = false;

      try {
        const recognition = new SpeechRec();
        recognition.lang = langOption.bcp47;
        recognition.continuous = !mobile;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
          speechRestartsRef.current = 0; // heard something: the session is healthy
          let finalText = '';
          let interim = '';
          if (mobile) {
            // Android sends cumulative results: the last one holds the whole utterance.
            const last = event.results[event.results.length - 1];
            const text = last?.[0]?.transcript ?? '';
            if (last?.isFinal) finalText = text;
            else interim = text;
          } else {
            for (let i = 0; i < event.results.length; i += 1) {
              const result = event.results[i];
              const chunk = result[0]?.transcript ?? '';
              if (result.isFinal) finalText += chunk + ' ';
              else interim += chunk;
            }
          }

          if (asPreview) {
            if (finalText) browserPreviewRef.current = joinText(base, finalText);
            setInterimText(joinText(browserPreviewRef.current, interim));
            return;
          }

          if (finalText) updateText(joinText(base, finalText));
          setInterimText(interim.trim());
        };

        recognition.onerror = (event) => {
          if (event.error === 'language-not-supported') {
            setUnsupportedByBrowser((prev) => new Set(prev).add(inputLanguage));
          }
          // Preview failures are silent: Wispr is still recording.
          if (asPreview) return;

          if (event.error === 'language-not-supported') {
            fatal = true;
            setErrorMessage(
              `${langOption.name} speech recognition is not supported by your browser. You can still type in ${langOption.name} below.`
            );
            setStatus('error');
            cleanupMedia();
            return;
          }
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            fatal = true;
            setMicPermission('denied');
            setErrorMessage(
              window.isSecureContext
                ? 'Microphone or speech permission was blocked. Allow the microphone for this site in your browser settings, or type below.'
                : 'Your browser blocks the microphone on this address. Open the https:// link (or localhost) to use voice, or type below.'
            );
            setStatus('error');
            cleanupMedia();
            return;
          }
          if (event.error === 'no-speech' || event.error === 'aborted') {
            // Short phone sessions often end with "no-speech"; onend restarts them quietly.
            return;
          }
          if (event.error === 'network') {
            fatal = true;
            setErrorMessage('Speech recognition needs an internet connection. Check your connection, or type below.');
            setStatus('error');
            cleanupMedia();
            return;
          }
          fatal = true;
          setErrorMessage(`Speech recognition stopped (${event.error}). You can edit or type below.`);
          setStatus('error');
          cleanupMedia();
        };

        recognition.onend = () => {
          if (asPreview) return;
          setInterimText('');
          if (isStoppingRef.current || fatal) return;
          // Still recording: start the next short session (phones end them after each pause;
          // desktop Chrome also ends long sessions). Give up after repeated silent restarts.
          if (activeEngineRef.current === 'browser' && speechRestartsRef.current < MAX_SILENT_RESTARTS) {
            speechRestartsRef.current += 1;
            if (restartRecognitionRef.current(false)) return;
          }
          activeEngineRef.current = 'none';
          cleanupMedia();
          setStatus('stopped');
          if (speechRestartsRef.current >= MAX_SILENT_RESTARTS) {
            setErrorMessage('No speech was heard for a while, so recording stopped. Tap the mic to continue.');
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

  useEffect(() => {
    restartRecognitionRef.current = startBrowserRecognition;
  }, [startBrowserRecognition]);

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

    // Browsers allow the microphone only on https:// or localhost — e.g. opening the app on a
    // phone through the laptop's IP (http://192.168…) blocks it.
    if (!window.isSecureContext) {
      setStatus('error');
      setErrorMessage(
        'Your browser blocks the microphone on this address. Open the https:// link (or localhost) to use voice, or type below.'
      );
      return;
    }

    const runId = ++runIdRef.current;
    isStoppingRef.current = false;
    speechRestartsRef.current = 0;

    // Phones can't share the microphone: if we open it for the waveform, speech recognition
    // hears nothing (Android Chrome). Let recognition own the mic and animate the bars instead.
    if (engine === 'browser' && isMobileDevice()) {
      activeEngineRef.current = 'browser';
      setLastEngine('browser');
      if (!startBrowserRecognition(false)) {
        activeEngineRef.current = 'none';
        setStatus('error');
        setErrorMessage('Could not start speech recognition. Please use the text input below.');
        return;
      }
      startSimulatedWaveform();
      autoStopRef.current = window.setTimeout(() => stopListeningRef.current(), MAX_RECORDING_MS);
      setStatus('listening');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMessage(
        'Microphone access is not available in this browser. Please use the text input below.'
      );
      return;
    }

    setStatus('requesting-permission');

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

    // Live browser preview next to Wispr only on desktop: phones can't share the mic.
    if (isBrowserVoiceAvailableFor(inputLanguage) && !(chosen === 'wispr' && isMobileDevice())) {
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
    startSimulatedWaveform,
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
