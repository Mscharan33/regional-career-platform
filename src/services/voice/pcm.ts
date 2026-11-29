/** Audio helpers for Wispr Flow: 16 kHz, mono, 16-bit PCM. */

export const TARGET_SAMPLE_RATE = 16_000;

/** Streaming downsampler (box filter) from the mic's native rate to 16 kHz. */
export class Downsampler {
  private readonly ratio: number;
  private rest: Float32Array = new Float32Array(0);

  constructor(inputRate: number, outputRate = TARGET_SAMPLE_RATE) {
    this.ratio = inputRate / outputRate;
  }

  process(chunk: Float32Array): Float32Array {
    if (this.ratio === 1) return chunk.slice(0);

    const data = new Float32Array(this.rest.length + chunk.length);
    data.set(this.rest, 0);
    data.set(chunk, this.rest.length);

    const outLength = Math.floor(data.length / this.ratio);
    const out = new Float32Array(outLength);
    for (let i = 0; i < outLength; i += 1) {
      const start = Math.floor(i * this.ratio);
      const end = Math.max(start + 1, Math.floor((i + 1) * this.ratio));
      let sum = 0;
      for (let j = start; j < end && j < data.length; j += 1) sum += data[j];
      out[i] = sum / (end - start);
    }

    this.rest = data.slice(Math.floor(outLength * this.ratio));
    return out;
  }
}

export function floatToInt16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

export function rmsVolume(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) sum += samples[i] * samples[i];
  return Math.min(1, Math.sqrt(sum / samples.length));
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

/** Raw little-endian int16 PCM as base64 (the WebSocket packet format used by Wispr's quickstart). */
export function int16ToBase64(pcm: Int16Array): string {
  return bytesToBase64(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength));
}

/** Wraps PCM packets in a 44-byte WAV header (the REST format: base64 16 kHz WAV). */
export function encodeWavBase64(packets: Int16Array[], sampleRate = TARGET_SAMPLE_RATE): string {
  const totalSamples = packets.reduce((n, p) => n + p.length, 0);
  const dataBytes = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (const packet of packets) {
    for (let i = 0; i < packet.length; i += 1) {
      view.setInt16(offset, packet[i], true);
      offset += 2;
    }
  }
  return bytesToBase64(new Uint8Array(buffer));
}
