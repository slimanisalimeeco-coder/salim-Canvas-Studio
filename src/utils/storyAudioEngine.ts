import { StoryLanguage, WordTiming } from "./stickmanEngine";

export type MusicMood = "none" | "cinematic" | "upbeat" | "calm" | "action" | "kids" | "custom";

export interface VoiceOption {
  id: string;
  lang: StoryLanguage;
  labelAr: string;
  labelEn: string;
  gender: "M" | "F";
}

export interface StoryVoiceClip {
  buffer: AudioBuffer;
  wordTimings: WordTiming[];
  engine: "neural" | "fallback";
  durationSec: number;
}

export interface SyncedScheduleEntry {
  sceneIdx: number;
  startSec: number;
  endSec: number;
  leadInSec: number;
  clip: StoryVoiceClip | null;
}

export const STORY_LANGUAGES: Array<{
  id: StoryLanguage;
  label: string;
  locale: string;
  rtl: boolean;
}> = [
  { id: "ar", label: "العربية (Arabic)", locale: "ar-SA", rtl: true },
  { id: "en", label: "English (الإنجليزية)", locale: "en-US", rtl: false },
  { id: "fr", label: "Français (الفرنسية)", locale: "fr-FR", rtl: false },
  { id: "es", label: "Español (الإسبانية)", locale: "es-ES", rtl: false },
  { id: "tr", label: "Türkçe (التركية)", locale: "tr-TR", rtl: false },
  { id: "de", label: "Deutsch (الألمانية)", locale: "de-DE", rtl: false },
];

export type VoiceDeliveryStyle =
  | "natural"
  | "storyteller"
  | "documentary"
  | "news_anchor"
  | "enthusiastic"
  | "calm";

export const VOICE_DELIVERY_STYLES: Array<{
  id: VoiceDeliveryStyle;
  ar: string;
  en: string;
}> = [
  { id: "natural", ar: "طبيعي متوازن", en: "Natural Balanced" },
  { id: "storyteller", ar: "حكواتي دافئ", en: "Warm Storyteller" },
  { id: "documentary", ar: "وثائقي رصين", en: "Documentary" },
  { id: "news_anchor", ar: "مذيع أخبار", en: "News Anchor" },
  { id: "enthusiastic", ar: "حماسي مشوّق", en: "Enthusiastic" },
  { id: "calm", ar: "هادئ ومريح", en: "Calm & Soft" },
];

export const NEURAL_VOICES: VoiceOption[] = [
  // Arabic (Saudi, UAE, Qatari, Jordanian, Lebanese, Kuwaiti, Moroccan, Egyptian Studio Neural Voices)
  { id: "ar-SA-HamedNeural", lang: "ar", labelAr: "حامد (السعودية) — راوي فصيح عميق", labelEn: "Hamed (Saudi) — Deep MSA Narrator (M)", gender: "M" },
  { id: "ar-AE-HamdanNeural", lang: "ar", labelAr: "حمدان (الإمارات) — دافئ وطبيعي جداً", labelEn: "Hamdan (UAE) — Warm Natural (M)", gender: "M" },
  { id: "ar-JO-TaimNeural", lang: "ar", labelAr: "تيم (الأردن) — إلقاء وثائقي متزن", labelEn: "Taim (Jordan) — Documentary Poise (M)", gender: "M" },
  { id: "ar-QA-MoazNeural", lang: "ar", labelAr: "معاذ (قطر) — نبرة إذاعية رخيمة", labelEn: "Moaz (Qatar) — Broadcast Warmth (M)", gender: "M" },
  { id: "ar-LB-RamiNeural", lang: "ar", labelAr: "رامي (لبنان) — واضح وسلس", labelEn: "Rami (Lebanon) — Smooth & Clear (M)", gender: "M" },
  { id: "ar-EG-ShakirNeural", lang: "ar", labelAr: "شاكر (مصر) — حيوي ومعبّر", labelEn: "Shakir (Egypt) — Warm Expressive (M)", gender: "M" },
  { id: "ar-SA-ZariyahNeural", lang: "ar", labelAr: "زارية (السعودية) — راوية فصيحة واضحة", labelEn: "Zariyah (Saudi) — Clear MSA (F)", gender: "F" },
  { id: "ar-AE-FatimaNeural", lang: "ar", labelAr: "فاطمة (الإمارات) — ناعمة وطبيعية", labelEn: "Fatima (UAE) — Soft Natural (F)", gender: "F" },
  { id: "ar-JO-SanaNeural", lang: "ar", labelAr: "سناء (الأردن) — إلقاء دافئ وهادئ", labelEn: "Sana (Jordan) — Warm Calm (F)", gender: "F" },
  { id: "ar-QA-AmalNeural", lang: "ar", labelAr: "أمل (قطر) — نبرة إخبارية واضحة", labelEn: "Amal (Qatar) — Crisp Broadcast (F)", gender: "F" },
  { id: "ar-LB-LaylaNeural", lang: "ar", labelAr: "ليلى (لبنان) — صوت سلس وودود", labelEn: "Layla (Lebanon) — Friendly Clear (F)", gender: "F" },
  { id: "ar-EG-SalmaNeural", lang: "ar", labelAr: "سلمى (مصر) — لطيفة ومعبرة", labelEn: "Salma (Egypt) — Expressive (F)", gender: "F" },
  { id: "ar-KW-FahedNeural", lang: "ar", labelAr: "فهد (الكويت) — نبرة قصصية دافئة", labelEn: "Fahed (Kuwait) — Storyteller (M)", gender: "M" },
  { id: "ar-MA-JamalNeural", lang: "ar", labelAr: "جمال (المغرب) — إلقاء رصين", labelEn: "Jamal (Morocco) — Poised (M)", gender: "M" },
  // English (Natural Multilingual HD Neural Voices)
  { id: "en-US-AndrewMultilingualNeural", lang: "en", labelAr: "أندرو (طبيعي فائق) — راوي وثائقي", labelEn: "Andrew HD — Natural Warm Narrator (M)", gender: "M" },
  { id: "en-US-AvaMultilingualNeural", lang: "en", labelAr: "آفا (طبيعية فائقة) — نبرة دافئة", labelEn: "Ava HD — Expressive Natural (F)", gender: "F" },
  { id: "en-US-BrianMultilingualNeural", lang: "en", labelAr: "برايان (طبيعي فائق) — شرح احترافي", labelEn: "Brian HD — Calm Authority (M)", gender: "M" },
  // French
  { id: "fr-FR-YvesNeural", lang: "fr", labelAr: "إيف — راوي فرنسي (رجالي)", labelEn: "Yves — French Narrator (M)", gender: "M" },
  { id: "fr-FR-YvetteNeural", lang: "fr", labelAr: "إيفيت — راوية فرنسية (نسائي)", labelEn: "Yvette — French Clear (F)", gender: "F" },
  // Spanish
  { id: "es-ES-AlvaroNeural", lang: "es", labelAr: "ألفارو — راوي إسباني (رجالي)", labelEn: "Alvaro — Spanish Narrator (M)", gender: "M" },
  { id: "es-ES-ElviraNeural", lang: "es", labelAr: "إلفيرا — راوية إسبانية (نسائي)", labelEn: "Elvira — Spanish Warm (F)", gender: "F" },
  // Turkish
  { id: "tr-TR-AhmetNeural", lang: "tr", labelAr: "أحمد — راوي تركي (رجالي)", labelEn: "Ahmet — Turkish Narrator (M)", gender: "M" },
  { id: "tr-TR-EmelNeural", lang: "tr", labelAr: "إيمل — راوية تركية (نسائي)", labelEn: "Emel — Turkish Clear (F)", gender: "F" },
  // German
  { id: "de-DE-ChristophNeural", lang: "de", labelAr: "كريستوف — راوي ألماني (رجالي)", labelEn: "Christoph — German Narrator (M)", gender: "M" },
  { id: "de-DE-TanjaNeural", lang: "de", labelAr: "تانيا — راوية ألمانية (نسائي)", labelEn: "Tanja — German Warm (F)", gender: "F" },
];

export function getVoicesForLang(lang: StoryLanguage): VoiceOption[] {
  const list = NEURAL_VOICES.filter((v) => v.lang === lang);
  return list.length > 0 ? list : NEURAL_VOICES.slice(0, 2);
}

export function getDefaultVoiceForLang(lang: StoryLanguage): string {
  return getVoicesForLang(lang)[0].id;
}

export const MUSIC_MOODS: Array<{ id: MusicMood; ar: string; en: string }> = [
  { id: "none", ar: "بدون موسيقى", en: "No Music" },
  { id: "cinematic", ar: "سينمائي ملحمي", en: "Cinematic Pad" },
  { id: "upbeat", ar: "حماسي ومرح", en: "Upbeat Synth" },
  { id: "calm", ar: "هادئ وتعليمي", en: "Calm Explainer" },
  { id: "action", ar: "أكشن وسرعة", en: "Action Pulse" },
  { id: "kids", ar: "موسيقى أطفال", en: "Playful Kids" },
];

export const TARGET_DURATION_PRESETS: Array<{ sec: number; ar: string; en: string }> = [
  { sec: 20, ar: "20 ث", en: "20s" },
  { sec: 30, ar: "30 ث", en: "30s" },
  { sec: 45, ar: "45 ث", en: "45s" },
  { sec: 60, ar: "1 د", en: "1m" },
  { sec: 90, ar: "1.5 د", en: "1.5m" },
  { sec: 120, ar: "2 د", en: "2m" },
  { sec: 180, ar: "3 د", en: "3m" },
];

const MIDI_TO_HZ = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function decodeBase64ToArrayBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generates a smooth, pleasant stereo loop AudioBuffer procedurally so exported
 * WebM videos always include crisp, royalty-free background music offline.
 */
function synthesizeMusicLoop(
  ctx: AudioContext,
  mood: Exclude<MusicMood, "none" | "custom">
): AudioBuffer {
  const sr = ctx.sampleRate;
  const durSec = 8.0;
  const length = Math.floor(sr * durSec);
  const buffer = ctx.createBuffer(2, length, sr);
  const L = buffer.getChannelData(0);
  const R = buffer.getChannelData(1);

  const progressions: Record<
    Exclude<MusicMood, "none" | "custom">,
    { chords: number[][]; bpm: number; bright: number; pulse: number }
  > = {
    cinematic: {
      chords: [
        [45, 52, 57, 60],
        [41, 48, 53, 57],
        [48, 55, 60, 64],
        [43, 50, 55, 59],
      ],
      bpm: 90,
      bright: 0.45,
      pulse: 0.35,
    },
    upbeat: {
      chords: [
        [48, 55, 60, 64],
        [43, 50, 55, 59],
        [45, 52, 57, 60],
        [41, 48, 53, 57],
      ],
      bpm: 120,
      bright: 0.75,
      pulse: 0.65,
    },
    calm: {
      chords: [
        [48, 55, 59, 64],
        [45, 52, 55, 60],
        [41, 48, 52, 57],
        [43, 50, 55, 59],
      ],
      bpm: 75,
      bright: 0.3,
      pulse: 0.15,
    },
    action: {
      chords: [
        [40, 47, 52, 55],
        [40, 47, 52, 55],
        [43, 50, 55, 59],
        [45, 52, 57, 60],
      ],
      bpm: 136,
      bright: 0.6,
      pulse: 0.9,
    },
    kids: {
      chords: [
        [60, 64, 67, 72],
        [65, 69, 72, 76],
        [67, 71, 74, 79],
        [60, 64, 67, 72],
      ],
      bpm: 112,
      bright: 0.85,
      pulse: 0.55,
    },
  };

  const cfg = progressions[mood];
  const barSec = durSec / cfg.chords.length;
  const beatSec = 60 / cfg.bpm;

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    const barIdx = Math.min(cfg.chords.length - 1, Math.floor(t / barSec));
    const barT = t - barIdx * barSec;
    const chord = cfg.chords[barIdx];

    const barEnv = Math.min(1, barT / 0.08) * Math.min(1, (barSec - barT) / 0.08);
    let padL = 0;
    let padR = 0;
    for (let v = 0; v < chord.length; v++) {
      const f = MIDI_TO_HZ(chord[v]);
      const detune = (v % 2 === 0 ? 1 : -1) * 0.002;
      const wL = Math.sin(2 * Math.PI * f * (1 + detune) * t);
      const wR = Math.sin(2 * Math.PI * f * (1 - detune) * t);
      const harmonic = cfg.bright * 0.22 * Math.sin(2 * Math.PI * f * 2 * t);
      padL += (wL + harmonic) * 0.12;
      padR += (wR + harmonic) * 0.12;
    }

    const stepDur = mood === "kids" || mood === "upbeat" ? beatSec * 0.5 : beatSec;
    const stepIdx = Math.floor(t / stepDur);
    const stepT = t - stepIdx * stepDur;
    const arpMidi = chord[stepIdx % chord.length] + 12;
    const arpEnv = Math.exp(-stepT * (mood === "calm" ? 4.5 : 8.5));
    const arp =
      Math.sin(2 * Math.PI * MIDI_TO_HZ(arpMidi) * t) * arpEnv * (0.09 + cfg.bright * 0.06);

    const beatT = t % beatSec;
    const bassEnv = Math.exp(-beatT * 10);
    const bass =
      Math.sin(2 * Math.PI * MIDI_TO_HZ(chord[0] - 12) * t) * bassEnv * 0.18 * cfg.pulse;

    const pan = 0.5 + 0.35 * Math.sin(t * 0.9);
    let sampleL = (padL * barEnv + bass + arp * (1 - pan)) * 0.72;
    let sampleR = (padR * barEnv + bass + arp * pan) * 0.72;

    const edgeFade = Math.min(1, t / 0.06) * Math.min(1, (durSec - t) / 0.06);
    sampleL *= edgeFade;
    sampleR *= edgeFade;

    L[i] = Math.max(-0.95, Math.min(0.95, sampleL));
    R[i] = Math.max(-0.95, Math.min(0.95, sampleR));
  }

  return buffer;
}

/**
 * Studio Web Audio Engine:
 * - Microsoft Neural multi-language narration with real word-boundary timestamps
 * - Broadcast voice mastering (highpass + presence EQ + gentle compressor)
 * - Exact AudioContext-clock timeline scheduler for zero-drift video-to-audio sync
 * - Optional looping background music with automated smooth ducking around voice
 * - Dual output: live speakers AND MediaStreamAudioDestinationNode for WebM muxing
 */
export class StoryAudioMixer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private voiceInput: AudioNode | null = null;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;

  private musicSource: AudioBufferSourceNode | null = null;
  private scheduledVoiceSources: AudioBufferSourceNode[] = [];
  private timelineOriginCtxTime: number | null = null;
  private timelineActive = false;

  private singleVoiceSource: AudioBufferSourceNode | null = null;
  private currentMoodPlaying: MusicMood = "none";
  private customMusicBuffer: AudioBuffer | null = null;
  private synthCache = new Map<string, AudioBuffer>();
  private clipCache = new Map<string, StoryVoiceClip>();

  private musicVolume = 0.28;
  private voiceVolume = 1.05;

  ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;

      // Warm studio broadcast vocal mastering chain: sub-rumble cut + natural chest warmth + gentle presence + smooth de-harsh + compressor
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 75;

      const warmth = this.ctx.createBiquadFilter();
      warmth.type = "lowshelf";
      warmth.frequency.value = 190;
      warmth.gain.value = 2.4;

      const presence = this.ctx.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 2600;
      presence.Q.value = 0.8;
      presence.gain.value = 1.6;

      const deHarsh = this.ctx.createBiquadFilter();
      deHarsh.type = "highshelf";
      deHarsh.frequency.value = 6200;
      deHarsh.gain.value = -2.2;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 18;
      comp.ratio.value = 2.6;
      comp.attack.value = 0.01;
      comp.release.value = 0.18;

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = this.voiceVolume;

      hp.connect(warmth);
      warmth.connect(presence);
      presence.connect(deHarsh);
      deHarsh.connect(comp);
      comp.connect(this.voiceGain);
      this.voiceInput = hp;

      this.mediaDest = this.ctx.createMediaStreamDestination();

      this.musicGain.connect(this.masterGain);
      this.voiceGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.mediaDest);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  async ensureRunning(): Promise<AudioContext | null> {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // ignore browser autoplay rejection until next gesture
      }
    }
    return ctx;
  }

  getRecordingAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    return this.mediaDest?.stream.getAudioTracks()[0] ?? null;
  }

  setVolumes(voiceVol: number, musicVol: number) {
    this.voiceVolume = Math.max(0, Math.min(1.5, voiceVol));
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    if (this.voiceGain && this.ctx) {
      this.voiceGain.gain.setTargetAtTime(this.voiceVolume, this.ctx.currentTime, 0.04);
    }
    if (this.musicGain && this.ctx && !this.timelineActive) {
      const target = this.singleVoiceSource ? this.musicVolume * 0.34 : this.musicVolume;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  async loadCustomMusic(file: File): Promise<string> {
    const ctx = this.ensureContext();
    if (!ctx) throw new Error("Web Audio is not supported in this browser.");
    const arr = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arr);
    this.customMusicBuffer = decoded;
    return file.name;
  }

  startMusic(mood: MusicMood) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    if (mood === "none") {
      this.stopMusic();
      return;
    }
    if (this.musicSource && this.currentMoodPlaying === mood) return;
    this.stopMusic();

    let buf: AudioBuffer | null = null;
    if (mood === "custom") {
      buf = this.customMusicBuffer;
    } else {
      buf = this.synthCache.get(mood) ?? null;
      if (!buf) {
        buf = synthesizeMusicLoop(ctx, mood);
        this.synthCache.set(mood, buf);
      }
    }
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.musicGain);
    src.start(0);
    this.musicSource = src;
    this.currentMoodPlaying = mood;
    if (!this.timelineActive) {
      this.musicGain.gain.setTargetAtTime(
        this.singleVoiceSource ? this.musicVolume * 0.34 : this.musicVolume,
        ctx.currentTime,
        0.08
      );
    }
  }

  stopMusic() {
    if (this.musicSource) {
      try {
        this.musicSource.stop();
        this.musicSource.disconnect();
      } catch {
        // ignore stopped source
      }
      this.musicSource = null;
    }
    this.currentMoodPlaying = "none";
  }

  async fetchSyncedClip(
    text: string,
    lang: StoryLanguage,
    voiceId?: string,
    rate = 1.0,
    pitchHz = 0,
    emotion?: string
  ): Promise<StoryVoiceClip | null> {
    const cleaned = text.trim();
    if (!cleaned) return null;
    const chosenVoice = voiceId || getDefaultVoiceForLang(lang);
    const emoKey = emotion?.trim().toLowerCase() || "neutral";
    const key = `${chosenVoice}|${rate.toFixed(2)}|${pitchHz}|${emoKey}|${lang}|${cleaned}`;
    const cached = this.clipCache.get(key);
    if (cached) return cached;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    try {
      const resp = await fetch("/api/stickman/tts-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          voiceId: chosenVoice,
          rate,
          pitchHz,
          emotion: emoKey,
          text: cleaned.slice(0, 720),
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          audioBase64?: string;
          wordTimings?: WordTiming[];
          engine?: "neural" | "fallback";
        };
        if (data.audioBase64) {
          const decoded = await ctx.decodeAudioData(decodeBase64ToArrayBuffer(data.audioBase64));
          const clip: StoryVoiceClip = {
            buffer: decoded,
            wordTimings: Array.isArray(data.wordTimings) ? data.wordTimings : [],
            engine: data.engine === "neural" ? "neural" : "fallback",
            durationSec: decoded.duration,
          };
          this.clipCache.set(key, clip);
          return clip;
        }
      }
    } catch {
      // Fall through to legacy GET proxy
    }

    try {
      const resp = await fetch(
        `/api/stickman/tts?lang=${encodeURIComponent(lang)}&voiceId=${encodeURIComponent(
          chosenVoice
        )}&text=${encodeURIComponent(cleaned.slice(0, 650))}`
      );
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      const clip: StoryVoiceClip = {
        buffer: decoded,
        wordTimings: [],
        engine: "fallback",
        durationSec: decoded.duration,
      };
      this.clipCache.set(key, clip);
      return clip;
    } catch {
      return null;
    }
  }

  /**
   * Schedules an entire multi-scene voice storyboard directly on the Web Audio hardware clock.
   * Video frames query getTimelineClockSec() so animation, subtitles, lip-sync, and narration
   * stay locked with zero drift.
   */
  startSyncedTimeline(schedule: SyncedScheduleEntry[], startOffsetSec = 0) {
    this.stopTimeline();
    const ctx = this.ensureContext();
    if (!ctx || !this.voiceInput) return;

    const now = ctx.currentTime + 0.04;
    this.timelineOriginCtxTime = now - startOffsetSec;
    this.timelineActive = true;

    if (this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setValueAtTime(this.musicVolume, ctx.currentTime);
    }

    for (const entry of schedule) {
      const clip = entry.clip;
      if (!clip) continue;
      const clipAbsStart = entry.startSec + entry.leadInSec;
      const clipAbsEnd = clipAbsStart + clip.durationSec;
      if (clipAbsEnd <= startOffsetSec + 0.02) continue;

      const src = ctx.createBufferSource();
      src.buffer = clip.buffer;
      src.connect(this.voiceInput);

      if (clipAbsStart >= startOffsetSec) {
        const delay = clipAbsStart - startOffsetSec;
        const when = now + delay;
        src.start(when, 0);
        if (this.musicGain) {
          const duckDown = Math.max(ctx.currentTime, when - 0.12);
          const duckUp = when + clip.durationSec;
          this.musicGain.gain.setValueAtTime(this.musicVolume, duckDown);
          this.musicGain.gain.linearRampToValueAtTime(this.musicVolume * 0.28, when);
          this.musicGain.gain.setValueAtTime(this.musicVolume * 0.28, duckUp);
          this.musicGain.gain.linearRampToValueAtTime(this.musicVolume, duckUp + 0.24);
        }
      } else {
        const clipOffset = Math.max(0, startOffsetSec - clipAbsStart);
        const remaining = Math.max(0.05, clip.durationSec - clipOffset);
        src.start(now, clipOffset);
        if (this.musicGain) {
          this.musicGain.gain.setValueAtTime(this.musicVolume * 0.28, now);
          this.musicGain.gain.setValueAtTime(this.musicVolume * 0.28, now + remaining);
          this.musicGain.gain.linearRampToValueAtTime(this.musicVolume, now + remaining + 0.24);
        }
      }

      this.scheduledVoiceSources.push(src);
    }
  }

  getTimelineClockSec(): number | null {
    if (
      !this.timelineActive ||
      !this.ctx ||
      this.ctx.state !== "running" ||
      this.timelineOriginCtxTime === null
    ) {
      return null;
    }
    return Math.max(0, this.ctx.currentTime - this.timelineOriginCtxTime);
  }

  stopTimeline() {
    for (const src of this.scheduledVoiceSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore stopped source
      }
    }
    this.scheduledVoiceSources = [];
    this.timelineOriginCtxTime = null;
    this.timelineActive = false;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.1);
    }
  }

  async playVoicePreview(
    text: string,
    lang: StoryLanguage,
    voiceId?: string,
    rate = 1.0,
    pitchHz = 0,
    emotion?: string
  ): Promise<StoryVoiceClip | null> {
    this.stopVoice();
    const clip = await this.fetchSyncedClip(text, lang, voiceId, rate, pitchHz, emotion);
    if (!clip) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.voiceInput) return null;

    const src = ctx.createBufferSource();
    src.buffer = clip.buffer;
    src.connect(this.voiceInput);

    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.28, ctx.currentTime, 0.08);
    }
    src.onended = () => {
      if (this.singleVoiceSource === src) {
        this.singleVoiceSource = null;
        if (this.musicGain && this.ctx && !this.timelineActive) {
          this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.22);
        }
      }
    };
    src.start(0);
    this.singleVoiceSource = src;
    return clip;
  }

  stopVoice() {
    this.stopTimeline();
    if (this.singleVoiceSource) {
      try {
        this.singleVoiceSource.stop();
        this.singleVoiceSource.disconnect();
      } catch {
        // ignore stopped source
      }
      this.singleVoiceSource = null;
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.15);
    }
  }

  stopAll() {
    this.stopVoice();
    this.stopMusic();
  }

  dispose() {
    this.stopAll();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.voiceGain = null;
      this.voiceInput = null;
      this.mediaDest = null;
    }
  }
}
