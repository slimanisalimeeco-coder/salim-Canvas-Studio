import { AudioSynthSpec } from "../types";

function renderNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Soft pink-ish filtered noise
    prev = 0.88 * prev + 0.12 * white;
    data[i] = prev * 0.65;
  }
  return buffer;
}

function buildAudioGraph(ctx: BaseAudioContext, spec: AudioSynthSpec) {
  const duration = Math.min(10, Math.max(1.5, Number(spec.durationSec) || 4));
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, 0);
  masterGain.gain.exponentialRampToValueAtTime(0.45, Math.min(0.35, duration * 0.18));
  masterGain.gain.setValueAtTime(0.4, Math.max(0.4, duration - 0.6));
  masterGain.gain.exponentialRampToValueAtTime(0.001, duration);
  masterGain.connect(ctx.destination);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = Math.max(0.1, Number(spec.modulationHz) || 0.6);
  lfoGain.gain.value = 18;
  lfo.connect(lfoGain);
  lfo.start(0);
  lfo.stop(duration);

  const layers =
    spec.layers && spec.layers.length > 0
      ? spec.layers
      : [
          {
            name: "Fundamental",
            freqHz: spec.baseFreqHz || 110,
            gain: 0.4,
            wave: spec.waveform || "sine",
            envelope: "pad" as const,
          },
        ];

  layers.forEach((layer, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = layer.wave || spec.waveform || "sine";
    const startFreq = Math.max(35, Math.min(2000, Number(layer.freqHz) || 110));
    osc.frequency.setValueAtTime(startFreq, 0);

    if (layer.envelope === "sweep") {
      osc.frequency.exponentialRampToValueAtTime(startFreq * 1.45, duration * 0.65);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 0.85, duration);
    }
    if (idx === 0) {
      lfoGain.connect(osc.frequency);
    }

    const baseGain = Math.min(0.6, Math.max(0.04, Number(layer.gain) || 0.25));
    if (layer.envelope === "pulse") {
      g.gain.setValueAtTime(0.01, 0);
      const step = Math.max(0.25, 60 / Math.max(40, spec.bpm || 90));
      for (let t = 0; t < duration - 0.15; t += step) {
        g.gain.setValueAtTime(baseGain, t);
        g.gain.exponentialRampToValueAtTime(0.02, Math.min(duration, t + step * 0.85));
      }
    } else {
      g.gain.setValueAtTime(0.005, 0);
      g.gain.linearRampToValueAtTime(baseGain, Math.min(0.4, duration * 0.25));
      g.gain.linearRampToValueAtTime(0.005, duration);
    }

    osc.connect(g);
    g.connect(masterGain);
    osc.start(0);
    osc.stop(duration);
  });

  const noiseLevel = Math.min(0.85, Math.max(0, Number(spec.noiseMix) || 0));
  if (noiseLevel > 0.02) {
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = renderNoiseBuffer(ctx, duration);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = Math.max(200, Math.min(2400, (spec.baseFreqHz || 180) * 2.5));
    filter.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.value = noiseLevel * 0.45;
    noiseSrc.connect(filter);
    filter.connect(ng);
    ng.connect(masterGain);
    noiseSrc.start(0);
    noiseSrc.stop(duration);
  }

  return duration;
}

let activeAudioCtx: AudioContext | null = null;

export function playAudioSynth(
  spec: AudioSynthSpec,
  onEnded?: () => void
): () => void {
  stopAudioSynth();
  const AudioCtor = window.AudioContext;
  if (!AudioCtor) {
    onEnded?.();
    return () => undefined;
  }

  const ctx = new AudioCtor();
  activeAudioCtx = ctx;
  const duration = buildAudioGraph(ctx, spec);
  const timer = window.setTimeout(() => {
    stopAudioSynth();
    onEnded?.();
  }, duration * 1000);

  return () => {
    window.clearTimeout(timer);
    stopAudioSynth();
  };
}

export function stopAudioSynth() {
  if (activeAudioCtx) {
    activeAudioCtx.close().catch(() => undefined);
    activeAudioCtx = null;
  }
}

export async function exportAudioSpecAsWav(spec: AudioSynthSpec) {
  const sampleRate = 44100;
  const duration = Math.min(10, Math.max(1.5, Number(spec.durationSec) || 4));
  const totalSamples = Math.floor(sampleRate * duration);
  const offline = new OfflineAudioContext(1, totalSamples, sampleRate);
  buildAudioGraph(offline, spec);
  const rendered = await offline.startRendering();

  const channel = rendered.getChannelData(0);
  const wavBytes = new ArrayBuffer(44 + channel.length * 2);
  const view = new DataView(wavBytes);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + channel.length * 2, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, "data");
  view.setUint32(40, channel.length * 2, true);

  let offset = 44;
  for (let i = 0; i < channel.length; i++) {
    const s = Math.max(-1, Math.min(1, channel[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const blob = new Blob([wavBytes], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(spec.title || "rustcanvas_audio").replace(/[^a-zA-Z0-9_-]+/g, "_")}.wav`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
