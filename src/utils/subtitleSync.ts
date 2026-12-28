export interface SyncWordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

const STRIP_NON_WORD_RE = /[^\p{L}\p{N}]/gu;
const STRIP_ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670]/g;

function normalizeToken(tok: string): string {
  return tok
    .replace(STRIP_ARABIC_DIACRITICS_RE, "")
    .replace(STRIP_NON_WORD_RE, "")
    .toLowerCase();
}

/**
 * Computes both the exact active spoken word index (aligned to EdgeTTS WordBoundary
 * metadata) and natural speech jaw aperture (0..1) so lip movement opens on syllables
 * and closes during pauses between words/sentences.
 */
export function computeLipSyncAndWordIndex(opts: {
  words: string[];
  wordTimings?: SyncWordTiming[];
  voiceTimeSec?: number;
  tNorm: number;
  speakingNow: boolean;
}): { activeWordIdx: number; mouthOpen: number } {
  const { words, wordTimings, voiceTimeSec, tNorm, speakingNow } = opts;

  let activeWordIdx = -1;
  let mouthOpen = 0;

  if (words.length === 0) {
    return { activeWordIdx: -1, mouthOpen: speakingNow ? 0.5 : 0 };
  }

  if (typeof voiceTimeSec === "number" && voiceTimeSec >= 0) {
    if (wordTimings && wordTimings.length > 0) {
      let matchedIdx = -1;
      for (let i = 0; i < wordTimings.length; i++) {
        if (voiceTimeSec >= wordTimings[i].startSec - 0.03) {
          matchedIdx = i;
        } else {
          break;
        }
      }

      if (matchedIdx >= 0) {
        // Greedy monotonic alignment from neural word tokens -> display words
        const normWords = words.map(normalizeToken);
        const mappedIndices: number[] = new Array(wordTimings.length).fill(-1);
        let wordCursor = 0;

        for (let i = 0; i < wordTimings.length; i++) {
          const tNormTok = normalizeToken(wordTimings[i].text);
          if (!tNormTok) {
            mappedIndices[i] = Math.min(words.length - 1, Math.max(0, wordCursor - 1));
            continue;
          }
          let found = -1;
          for (let look = 0; look < 4 && wordCursor + look < words.length; look++) {
            const wTok = normWords[wordCursor + look];
            if (
              wTok &&
              (wTok === tNormTok || wTok.includes(tNormTok) || tNormTok.includes(wTok))
            ) {
              found = wordCursor + look;
              break;
            }
          }
          if (found >= 0) {
            mappedIndices[i] = found;
            wordCursor = found + 1;
          } else {
            mappedIndices[i] = Math.min(words.length - 1, wordCursor);
          }
        }

        const candidateIdx = mappedIndices[matchedIdx];
        activeWordIdx =
          candidateIdx >= 0
            ? Math.min(words.length - 1, candidateIdx)
            : Math.min(
                words.length - 1,
                Math.floor((matchedIdx / Math.max(1, wordTimings.length)) * words.length)
              );

        // Phoneme/word-boundary lip-sync envelope
        const curTiming = wordTimings[matchedIdx];
        const inWord =
          voiceTimeSec >= curTiming.startSec - 0.025 &&
          voiceTimeSec <= curTiming.endSec + 0.05;
        if (speakingNow) {
          if (inWord) {
            const span = Math.max(0.09, curTiming.endSec - curTiming.startSec);
            const prog = Math.max(0, Math.min(1, (voiceTimeSec - curTiming.startSec) / span));
            const syllablePulse = 0.55 + 0.45 * Math.abs(Math.sin(voiceTimeSec * 24));
            mouthOpen = Math.max(0.18, Math.sin(prog * Math.PI) * syllablePulse);
          } else {
            mouthOpen = 0.06;
          }
        }
      }
    } else if (speakingNow) {
      const estWord = Math.floor(tNorm * words.length * 1.05);
      activeWordIdx = Math.max(0, Math.min(words.length - 1, estWord));
      mouthOpen = Math.max(0.15, Math.min(0.95, 0.42 + 0.48 * Math.abs(Math.sin(voiceTimeSec * 20))));
    }
  } else if (speakingNow) {
    mouthOpen = Math.max(0.15, Math.min(0.95, 0.45 + 0.45 * Math.sin(tNorm * 28)));
  }

  return { activeWordIdx, mouthOpen };
}
