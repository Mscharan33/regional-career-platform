import { Downsampler, TARGET_SAMPLE_RATE, floatToInt16, rmsVolume } from '@/services/voice/pcm';

/**
 * Captures microphone audio as fixed-length 16 kHz mono int16 packets.
 * Wispr Flow requires every packet in a session to have the same duration, so the
 * final partial packet is zero-padded on flush.
 */

export const PACKET_DURATION_SECS = 0.25;
const PACKET_SAMPLES = Math.round(TARGET_SAMPLE_RATE * PACKET_DURATION_SECS);

export type PacketHandler = (pcm: Int16Array, volume: number) => void;

export interface PcmCapture {
  /** Emits any buffered audio as a final zero-padded packet. */
  flush: () => void;
  stop: () => void;
}

const WORKLET_SOURCE = `
class VoiceResumePcmTap extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel && channel.length) this.port.postMessage(channel.slice(0));
    return true;
  }
}
registerProcessor('voiceresume-pcm-tap', VoiceResumePcmTap);
`;

export function canCapturePcm(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown };
  const hasGetUserMedia = typeof navigator.mediaDevices?.getUserMedia === 'function';
  return hasGetUserMedia && Boolean(w.AudioContext || w.webkitAudioContext);
}

export async function startPcmCapture(stream: MediaStream, onPacket: PacketHandler): Promise<PcmCapture> {
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) throw new Error('AudioContext is not available');

  const ctx = new Ctor();
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});

  const source = ctx.createMediaStreamSource(stream);
  const silent = ctx.createGain();
  silent.gain.value = 0;
  silent.connect(ctx.destination);

  const downsampler = new Downsampler(ctx.sampleRate);
  let packet = new Float32Array(PACKET_SAMPLES);
  let filled = 0;
  let stopped = false;

  const emit = (samples: Float32Array) => {
    onPacket(floatToInt16(samples), rmsVolume(samples));
  };

  const handleChunk = (chunk: Float32Array) => {
    if (stopped) return;
    const resampled = downsampler.process(chunk);
    let offset = 0;
    while (offset < resampled.length) {
      const take = Math.min(PACKET_SAMPLES - filled, resampled.length - offset);
      packet.set(resampled.subarray(offset, offset + take), filled);
      filled += take;
      offset += take;
      if (filled === PACKET_SAMPLES) {
        emit(packet);
        packet = new Float32Array(PACKET_SAMPLES);
        filled = 0;
      }
    }
  };

  let disconnectTap: () => void;

  if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
    const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: 'application/javascript' }));
    try {
      await ctx.audioWorklet.addModule(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    const node = new AudioWorkletNode(ctx, 'voiceresume-pcm-tap');
    node.port.onmessage = (ev: MessageEvent<Float32Array>) => handleChunk(ev.data);
    source.connect(node);
    node.connect(silent);
    disconnectTap = () => {
      node.port.onmessage = null;
      node.disconnect();
    };
  } else {
    // Legacy fallback for browsers without AudioWorklet.
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    processor.onaudioprocess = (ev) => handleChunk(ev.inputBuffer.getChannelData(0));
    source.connect(processor);
    processor.connect(silent);
    disconnectTap = () => {
      processor.onaudioprocess = null;
      processor.disconnect();
    };
  }

  return {
    flush() {
      if (stopped || filled === 0) return;
      // Remaining samples are already in `packet`; the rest stays zero (silence padding).
      emit(packet);
      packet = new Float32Array(PACKET_SAMPLES);
      filled = 0;
    },
    stop() {
      if (stopped) return;
      stopped = true;
      disconnectTap();
      source.disconnect();
      silent.disconnect();
      ctx.close().catch(() => {});
    },
  };
}
