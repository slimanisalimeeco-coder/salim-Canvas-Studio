import { FreeDCameraState, SpidercamFlightPreset } from "../types";

export const SPIDERCAM_ANCHORS: ReadonlyArray<[number, number, number]> = [
  [-11, 10.5, -6.5],
  [11, 10.5, -6.5],
  [11, 10.5, 11.5],
  [-11, 10.5, 11.5],
];

function writeS24(target: Uint8Array, offset: number, raw: number): void {
  const clamped = Math.max(-0x00800000, Math.min(0x007fffff, Math.round(raw))) | 0;
  target[offset] = (clamped >> 16) & 0xff;
  target[offset + 1] = (clamped >> 8) & 0xff;
  target[offset + 2] = clamped & 0xff;
}

function writeU24(target: Uint8Array, offset: number, raw: number): void {
  const clamped = Math.max(0, Math.min(0x00ffffff, Math.round(raw)));
  target[offset] = (clamped >> 16) & 0xff;
  target[offset + 1] = (clamped >> 8) & 0xff;
  target[offset + 2] = clamped & 0xff;
}

/**
 * Encodes a FreeD D1 29-byte binary camera tracking packet with exact checksum.
 */
export function encodeFreeDD1Packet(state: FreeDCameraState): Uint8Array {
  const pkt = new Uint8Array(29);
  pkt[0] = 0xd1;
  pkt[1] = state.cameraId & 0xff;

  writeS24(pkt, 2, state.panDeg * 32768);
  writeS24(pkt, 5, state.tiltDeg * 32768);
  writeS24(pkt, 8, state.rollDeg * 32768);

  // FreeD coordinates are encoded in millimeters * 64
  writeS24(pkt, 11, state.posX * 1000 * 64);
  writeS24(pkt, 14, state.posZ * 1000 * 64);
  writeS24(pkt, 17, state.posY * 1000 * 64);

  writeU24(pkt, 20, state.zoomRaw);
  writeU24(pkt, 23, state.focusRaw);

  let sum = 0;
  for (let i = 0; i < 28; i++) sum += pkt[i];
  pkt[28] = (0x40 - sum) & 0xff;
  return pkt;
}

export function formatFreeDHex(pkt: Uint8Array): string {
  return Array.from(pkt)
    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

export function formatSmpteTimecode(elapsedSec: number, fps: number): string {
  const safeFps = Math.max(1, Math.round(fps));
  const totalFrames = Math.floor(Math.max(0, elapsedSec) * safeFps);
  const f = totalFrames % safeFps;
  const totalSecs = Math.floor(totalFrames / safeFps);
  const s = totalSecs % 60;
  const totalMins = Math.floor(totalSecs / 60);
  const m = totalMins % 60;
  const h = Math.floor(totalMins / 60) % 24;
  return [h, m, s, f].map((v) => String(v).padStart(2, "0")).join(":");
}

export function sampleSpidercamFlight(
  preset: SpidercamFlightPreset,
  elapsedSec: number,
  speed: number,
  fallback: FreeDCameraState
): FreeDCameraState {
  if (preset === "manual") return fallback;

  const t = elapsedSec * speed * 0.42;
  let posX = fallback.posX;
  let posY = fallback.posY;
  let posZ = fallback.posZ;

  if (preset === "orbit") {
    posX = Math.sin(t) * 9.6;
    posZ = 5.4 + Math.cos(t) * 6.8;
    posY = 5.1 + Math.sin(t * 1.35) * 1.45;
  } else if (preset === "flyover") {
    posX = Math.sin(t * 0.8) * 7.8;
    posZ = 10.6 - (Math.cos(t * 0.5) * 0.5 + 0.5) * 8.6;
    posY = 6.9 + Math.cos(t * 1.2) * 1.2;
  } else if (preset === "dolly") {
    posX = Math.sin(t * 0.5) * 2.4;
    posZ = 9.0 + Math.cos(t * 0.72) * 4.4;
    posY = 2.8 + Math.sin(t * 0.72) * 1.65;
  }

  const targetY = 3.2;
  const dx = -posX;
  const dy = targetY - posY;
  const dz = -posZ;
  const panDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const horiz = Math.max(0.001, Math.hypot(dx, dz));
  const tiltDeg = (Math.atan2(dy, horiz) * 180) / Math.PI;
  const rollDeg = Math.sin(t * 0.5) * 1.6;

  return {
    ...fallback,
    panDeg: Number(panDeg.toFixed(1)),
    tiltDeg: Number(tiltDeg.toFixed(1)),
    rollDeg: Number(rollDeg.toFixed(1)),
    posX: Number(posX.toFixed(2)),
    posY: Number(posY.toFixed(2)),
    posZ: Number(posZ.toFixed(2)),
  };
}
