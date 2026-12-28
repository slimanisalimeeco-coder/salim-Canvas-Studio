import JSZip from "jszip";
import {
  PartyGameGenre,
  PartyThemePreset,
  RaceStageConfig,
  RaceStageTemplate,
} from "../types";

export const STAGE_TEMPLATES: Record<
  RaceStageTemplate,
  {
    name: string;
    nameAr: string;
    color: string;
    length: number;
    width: number;
    elevationStep: number;
    speedMultiplier: number;
    hasFallTiles: boolean;
    sweepers: number;
    hammers: number;
    sliders: number;
    bumpers: number;
    boosts: number;
  }
> = {
  bumper_meadow: {
    name: "Bumper Meadow",
    nameAr: "مرج المصدّات",
    color: "#fef08a",
    length: 26,
    width: 14,
    elevationStep: 0,
    speedMultiplier: 1.0,
    hasFallTiles: false,
    sweepers: 1,
    hammers: 0,
    sliders: 0,
    bumpers: 4,
    boosts: 2,
  },
  sweeper_gauntlet: {
    name: "Sweeper Gauntlet",
    nameAr: "ممر الدوّارات",
    color: "#a5f3fc",
    length: 26,
    width: 13,
    elevationStep: 1.6,
    speedMultiplier: 1.2,
    hasFallTiles: false,
    sweepers: 2,
    hammers: 0,
    sliders: 2,
    bumpers: 2,
    boosts: 1,
  },
  hammer_bridge: {
    name: "Hammer Sky-Bridge",
    nameAr: "جسر المطارق",
    color: "#f9a8d4",
    length: 26,
    width: 11,
    elevationStep: 1.6,
    speedMultiplier: 1.15,
    hasFallTiles: true,
    sweepers: 0,
    hammers: 3,
    sliders: 0,
    bumpers: 0,
    boosts: 0,
  },
  falling_tiles: {
    name: "Hex Fall Arena",
    nameAr: "ساحة البلاط المتساقط",
    color: "#c4b5fd",
    length: 24,
    width: 11,
    elevationStep: 1.5,
    speedMultiplier: 1.3,
    hasFallTiles: true,
    sweepers: 1,
    hammers: 1,
    sliders: 0,
    bumpers: 0,
    boosts: 1,
  },
  chaos_mix: {
    name: "Chaos Turbine",
    nameAr: "تحدي الفوضى الشامل",
    color: "#fdba74",
    length: 30,
    width: 13,
    elevationStep: 1.8,
    speedMultiplier: 1.45,
    hasFallTiles: false,
    sweepers: 2,
    hammers: 2,
    sliders: 2,
    bumpers: 4,
    boosts: 2,
  },
  crown_summit: {
    name: "Crown Summit",
    nameAr: "قمة التاج الذهبي",
    color: "#fde047",
    length: 20,
    width: 15,
    elevationStep: 1.4,
    speedMultiplier: 1.35,
    hasFallTiles: false,
    sweepers: 1,
    hammers: 0,
    sliders: 1,
    bumpers: 2,
    boosts: 2,
  },
};

export function createStageFromTemplate(
  template: RaceStageTemplate,
  index: number
): RaceStageConfig {
  const tpl = STAGE_TEMPLATES[template];
  return {
    id: `stage-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    name: tpl.name,
    nameAr: tpl.nameAr,
    template,
    color: tpl.color,
    length: tpl.length,
    width: tpl.width,
    elevationStep: index === 0 ? 0 : tpl.elevationStep,
    speedMultiplier: tpl.speedMultiplier,
    hasFallTiles: tpl.hasFallTiles,
    sweepers: tpl.sweepers,
    hammers: tpl.hammers,
    sliders: tpl.sliders,
    bumpers: tpl.bumpers,
    boosts: tpl.boosts,
  };
}

export function createDefaultRaceStages(): RaceStageConfig[] {
  return [
    createStageFromTemplate("bumper_meadow", 0),
    createStageFromTemplate("sweeper_gauntlet", 1),
    createStageFromTemplate("hammer_bridge", 2),
    createStageFromTemplate("crown_summit", 3),
  ];
}

export interface PartyGameExportConfig {
  title: string;
  genre: PartyGameGenre;
  theme: PartyThemePreset;
  botCount: number;
  gameSpeed: number;
  stages: RaceStageConfig[];
  exportedAt: string;
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates a fully self-contained, playable HTML5 game file (runs offline in any browser).
 */
export function buildStandaloneWebGameHtml(cfg: PartyGameExportConfig): string {
  const safeTitle = escapeHtmlText(cfg.title || "Cartoon Party Race");
  const safeCfg = safeJsonForInlineScript(cfg);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0d111a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      overflow: hidden;
    }
    .topbar {
      width: min(980px, 96vw);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: #111622;
      border: 1px solid #334155;
      border-bottom: none;
      border-radius: 12px 12px 0 0;
      font-size: 13px;
    }
    .badge {
      padding: 3px 9px;
      border-radius: 6px;
      background: #1e293b;
      border: 1px solid #475569;
      color: #fde047;
      font-family: monospace;
      font-size: 12px;
    }
    button {
      background: #f59e0b;
      color: #020617;
      font-weight: 700;
      border: none;
      border-radius: 6px;
      padding: 6px 12px;
      cursor: pointer;
    }
    canvas {
      width: min(980px, 96vw);
      height: min(600px, 76vh);
      display: block;
      border: 1px solid #334155;
      border-radius: 0 0 12px 12px;
      background: #0ea5e9;
    }
    .hint {
      margin-top: 8px;
      font-size: 12px;
      color: #94a3b8;
      font-family: monospace;
    }
  </style>
</head>
<body>
  <div class="topbar">
    <div><strong>${safeTitle}</strong> · <span id="hudStage" class="badge">Stage 1</span></div>
    <div style="display:flex;align-items:center;gap:8px;">
      <span id="hudRound" class="badge">Round 1</span>
      <span id="hudRank" class="badge">#1</span>
      <span id="hudWins" class="badge">Wins: 0</span>
      <button id="restartBtn">Reset</button>
    </div>
  </div>
  <canvas id="game" width="980" height="600"></canvas>
  <div class="hint">Controls: WASD / Arrow Keys to move · Space to Jump / Boost Dash · Reach the Golden Crown!</div>
  <script>
    const CONFIG = ${safeCfg};
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");
    const hudStage = document.getElementById("hudStage");
    const hudRound = document.getElementById("hudRound");
    const hudRank = document.getElementById("hudRank");
    const hudWins = document.getElementById("hudWins");

    const THEME_SKY = {
      sunny_toybox: "#38bdf8",
      neon_arcade: "#1e1b4b",
      space_pastel: "#0f172a",
      forest_meadow: "#16a34a"
    };
    const COLORS = ["#38bdf8", "#f43f5e", "#fbbf24", "#34d399", "#a855f7", "#fb923c", "#f472b6", "#22d3ee"];

    const stages = (CONFIG.stages && CONFIG.stages.length > 0) ? CONFIG.stages : [
      { name: "Stage 1", color: "#fef08a", length: 26, width: 14, speedMultiplier: 1, sweepers: 1, hammers: 1, sliders: 1, bumpers: 3, boosts: 2, hasFallTiles: false }
    ];

    const SCALE = 28;
    const layout = [];
    let cursorZ = 0;
    const obstacles = [];
    const tiles = [];

    stages.forEach((st, idx) => {
      const lenPx = st.length * SCALE;
      const wPx = st.width * SCALE;
      const yTop = cursorZ;
      const yBot = cursorZ + lenPx;
      layout.push({ idx, st, yTop, yBot, wPx });

      // Generate stage obstacles deterministically
      for (let i = 0; i < (st.sweepers || 0); i++) {
        obstacles.push({ kind: "sweeper", x: 0, y: yTop + ((i + 1) / ((st.sweepers || 0) + 1)) * lenPx, r: Math.min(wPx * 0.42, 130), ang: i * 1.4, spd: (1.7 + i * 0.2) * (st.speedMultiplier || 1), stageIdx: idx });
      }
      for (let i = 0; i < (st.hammers || 0); i++) {
        obstacles.push({ kind: "hammer", x: 0, y: yTop + ((i + 0.7) / ((st.hammers || 0) + 0.5)) * lenPx, w: wPx * 0.42, phase: i * 1.8, spd: 2.0 * (st.speedMultiplier || 1), stageIdx: idx });
      }
      for (let i = 0; i < (st.sliders || 0); i++) {
        obstacles.push({ kind: "slider", baseX: 0, x: 0, y: yTop + ((i + 0.6) / ((st.sliders || 0) + 0.4)) * lenPx, w: 96, h: 30, span: wPx * 0.34, phase: i * Math.PI, spd: 1.5 * (st.speedMultiplier || 1), stageIdx: idx });
      }
      for (let i = 0; i < (st.bumpers || 0); i++) {
        const side = i % 2 === 0 ? -1 : 1;
        obstacles.push({ kind: "bumper", x: side * wPx * 0.22, y: yTop + ((i + 0.8) / ((st.bumpers || 0) + 0.8)) * lenPx, r: 28, stageIdx: idx });
      }
      for (let i = 0; i < (st.boosts || 0); i++) {
        obstacles.push({ kind: "boost", x: ((i % 2 === 0 ? -1 : 1) * wPx * 0.14), y: yTop + ((i + 0.5) / ((st.boosts || 0) + 0.5)) * lenPx, w: 56, h: 66, stageIdx: idx });
      }
      if (st.hasFallTiles) {
        const cols = 3;
        const rows = Math.max(3, Math.floor(st.length / 6));
        const tw = wPx / cols;
        const th = (lenPx * 0.65) / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            tiles.push({
              x: -wPx / 2 + (c + 0.5) * tw,
              y: yTop + lenPx * 0.18 + (r + 0.5) * th,
              w: tw - 8,
              h: th - 8,
              shake: 0,
              dropped: false,
              respawn: 0,
              color: ["#fde047","#38bdf8","#c084fc","#34d399","#fb7185"][(r + c) % 5]
            });
          }
        }
      }
      cursorZ = yBot + 140; // ramp gap
    });

    const TOTAL_LEN = cursorZ;
    let round = 1;
    let banner = "";
    let bannerTimer = 0;
    const keys = {};
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

    const botCount = Math.max(2, Math.min(7, Number(CONFIG.botCount) || 5));
    let actors = [];
    function spawnActors(resetScores) {
      const prev = actors;
      actors = [];
      for (let i = 0; i <= botCount; i++) {
        actors.push({
          id: i,
          name: i === 0 ? "You" : "Bot " + i,
          isPlayer: i === 0,
          color: COLORS[i % COLORS.length],
          x: (i - botCount / 2) * 34,
          y: 35,
          vx: 0,
          vy: 0,
          jump: 0,
          jumpCooldown: 0,
          wins: resetScores ? 0 : (prev[i]?.wins || 0),
          cpY: 35,
          stage: 1
        });
      }
      tiles.forEach((t) => { t.dropped = false; t.shake = 0; t.respawn = 0; });
    }
    spawnActors(true);
    document.getElementById("restartBtn").onclick = () => { round = 1; banner = ""; spawnActors(true); };

    let last = performance.now();
    let clock = 0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000) * (CONFIG.gameSpeed || 1);
      last = now;
      clock += dt;
      const diff = 1 + Math.min(1.5, (round - 1) * 0.14);

      if (bannerTimer > 0) {
        bannerTimer -= dt;
        if (bannerTimer <= 0) { round++; banner = ""; spawnActors(false); }
      }

      obstacles.forEach((o) => {
        if (o.kind === "sweeper") o.ang += dt * o.spd * diff;
        if (o.kind === "slider") o.x = Math.sin(clock * o.spd * diff + o.phase) * o.span;
        if (o.kind === "hammer") o.x = Math.sin(clock * o.spd * diff + o.phase) * o.w;
      });
      tiles.forEach((t) => {
        if (t.dropped) {
          t.respawn -= dt;
          if (t.respawn <= 0) { t.dropped = false; t.shake = 0; }
        } else if (t.shake > 0) {
          t.shake -= dt;
          if (t.shake <= 0) { t.dropped = true; t.respawn = 3.2; }
        }
      });

      actors.forEach((a) => {
        a.jumpCooldown = Math.max(0, a.jumpCooldown - dt);
        a.jump = Math.max(0, a.jump - dt * 2.4);
        let mx = 0, my = 0;
        if (a.isPlayer) {
          if (keys["a"] || keys["arrowleft"]) mx -= 1;
          if (keys["d"] || keys["arrowright"]) mx += 1;
          if (keys["w"] || keys["arrowup"]) my += 1;
          if (keys["s"] || keys["arrowdown"]) my -= 1;
          if (keys[" "] && a.jumpCooldown <= 0) { a.jump = 1; a.jumpCooldown = 0.7; a.vy += 120; }
        } else {
          mx = Math.sin(clock * 1.4 + a.id * 2) * 0.55;
          my = 1;
          if (Math.random() < 0.01 && a.jumpCooldown <= 0) { a.jump = 1; a.jumpCooldown = 1.4; }
        }
        const sp = a.isPlayer ? 245 : 195;
        const ml = Math.hypot(mx, my) || 1;
        if (Math.hypot(mx, my) > 0.01) {
          a.vx += ((mx / ml) * sp - a.vx) * Math.min(1, dt * 7);
          a.vy += ((my / ml) * sp - a.vy) * Math.min(1, dt * 7);
        } else {
          a.vx *= 0.88; a.vy *= 0.88;
        }
        a.x += a.vx * dt;
        a.y = Math.max(0, a.y + a.vy * dt);

        // Determine current stage & bounds
        let cur = layout[0];
        for (const l of layout) { if (a.y >= l.yTop - 80) cur = l; }
        a.stage = cur.idx + 1;
        if (a.y > cur.yTop + 20) a.cpY = Math.max(a.cpY, cur.yTop + 30);
        const halfW = cur.wPx / 2 - 14;
        a.x = Math.max(-halfW, Math.min(halfW, a.x));

        // Falling tiles check
        if (a.jump <= 0.1) {
          for (const t of tiles) {
            if (Math.abs(a.x - t.x) < t.w / 2 && Math.abs(a.y - t.y) < t.h / 2) {
              if (t.dropped) { a.y = a.cpY; a.x = 0; a.vy = 0; }
              else if (t.shake <= 0) t.shake = 0.7;
            }
          }
        }

        // Obstacles
        obstacles.forEach((o) => {
          if (o.kind === "bumper") {
            const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy);
            if (d < o.r + 14) { a.vx = (dx / Math.max(d,1)) * 380; a.vy = (dy / Math.max(d,1)) * 380; }
          } else if (o.kind === "boost") {
            if (Math.abs(a.x - o.x) < o.w / 2 && Math.abs(a.y - o.y) < o.h / 2) a.vy = 420;
          } else if (o.kind === "slider" && a.jump < 0.35) {
            if (Math.abs(a.x - o.x) < o.w / 2 + 12 && Math.abs(a.y - o.y) < o.h / 2 + 12) { a.vy = -240; a.vx = (a.x >= o.x ? 1 : -1) * 260; }
          } else if (o.kind === "hammer" && a.jump < 0.35) {
            if (Math.abs(a.x - o.x) < 34 && Math.abs(a.y - o.y) < 34) { a.vy = -200; a.vx = (a.x >= o.x ? 1 : -1) * 320; }
          } else if (o.kind === "sweeper" && a.jump < 0.28) {
            const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy);
            if (d < o.r) {
              const bx = Math.cos(o.ang), by = Math.sin(o.ang);
              const cross = Math.abs(dx * by - dy * bx);
              if (cross < 18) { a.vy = -260; a.vx = (Math.random() - 0.5) * 320; }
            }
          }
        });

        if (a.y >= TOTAL_LEN - 110 && bannerTimer <= 0) {
          a.wins++;
          banner = a.name + " Wins Round " + round + "!";
          bannerTimer = 2.4;
        }
      });

      const sorted = [...actors].sort((p, q) => q.y - p.y);
      const pl = actors[0];
      const rank = sorted.findIndex((a) => a.isPlayer) + 1;
      hudStage.textContent = "Stage " + pl.stage + "/" + stages.length + " · " + (stages[pl.stage - 1]?.name || "");
      hudRound.textContent = "Round " + round;
      hudRank.textContent = "#" + rank + "/" + actors.length;
      hudWins.textContent = "Wins: " + pl.wins;

      // Render world scrolling forward (upward on screen)
      ctx.fillStyle = THEME_SKY[CONFIG.theme] || "#38bdf8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const camY = pl.y + 120;
      const toScreen = (wx, wy) => [canvas.width / 2 + wx, canvas.height * 0.72 - (wy - camY + 120)];

      // Draw ramps & stage decks
      layout.forEach((l, i) => {
        const [, sy1] = toScreen(0, l.yBot);
        const [, sy2] = toScreen(0, l.yTop);
        ctx.fillStyle = l.st.color || "#fef08a";
        ctx.fillRect(canvas.width / 2 - l.wPx / 2, sy1, l.wPx, sy2 - sy1);
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 4;
        ctx.strokeRect(canvas.width / 2 - l.wPx / 2, sy1, l.wPx, sy2 - sy1);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 14px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("STAGE " + (i + 1) + ": " + l.st.name, canvas.width / 2, sy2 - 14);
        // Connecting ramp
        if (i < layout.length - 1) {
          const [, ry1] = toScreen(0, l.yBot + 140);
          ctx.fillStyle = "#fb923c";
          ctx.fillRect(canvas.width / 2 - 110, ry1, 220, sy1 - ry1);
        }
      });

      // Finish Crown Arch
      const [fx, fy] = toScreen(0, TOTAL_LEN - 110);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(fx - 180, fy - 12, 360, 24);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui";
      ctx.fillText("★ CROWN FINISH ★", fx, fy + 6);

      // Falling tiles
      tiles.forEach((t) => {
        if (t.dropped) return;
        const [sx, sy] = toScreen(t.x, t.y);
        const jx = t.shake > 0 ? Math.sin(now * 0.08) * 4 : 0;
        ctx.fillStyle = t.color;
        ctx.fillRect(sx - t.w / 2 + jx, sy - t.h / 2, t.w, t.h);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - t.w / 2 + jx, sy - t.h / 2, t.w, t.h);
      });

      // Obstacles
      obstacles.forEach((o) => {
        const [sx, sy] = toScreen(o.x, o.y);
        if (o.kind === "bumper") {
          ctx.beginPath(); ctx.arc(sx, sy, o.r, 0, Math.PI * 2);
          ctx.fillStyle = "#ec4899"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.stroke();
        } else if (o.kind === "boost") {
          ctx.fillStyle = "#22d3ee"; ctx.fillRect(sx - o.w/2, sy - o.h/2, o.w, o.h);
          ctx.fillStyle = "#fef08a"; ctx.font = "bold 22px system-ui"; ctx.fillText("▲", sx, sy + 8);
        } else if (o.kind === "slider") {
          ctx.fillStyle = "#f43f5e"; ctx.fillRect(sx - o.w/2, sy - o.h/2, o.w, o.h);
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3; ctx.strokeRect(sx - o.w/2, sy - o.h/2, o.w, o.h);
        } else if (o.kind === "hammer") {
          ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2);
          ctx.fillStyle = "#f97316"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#0f172a"; ctx.stroke();
        } else if (o.kind === "sweeper") {
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(-o.ang);
          ctx.fillStyle = "#ef4444"; ctx.fillRect(-o.r, -9, o.r * 2, 18);
          ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      });

      // Actors
      actors.forEach((a) => {
        const [sx, sy] = toScreen(a.x, a.y);
        const rad = 14 + a.jump * 6;
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = a.color; ctx.fill();
        ctx.lineWidth = a.isPlayer ? 4 : 2;
        ctx.strokeStyle = a.isPlayer ? "#fde047" : "#0f172a";
        ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "bold 11px system-ui";
        ctx.fillText(a.name, sx, sy - rad - 6);
      });

      if (banner) {
        ctx.fillStyle = "rgba(15,23,42,0.88)";
        ctx.fillRect(canvas.width/2 - 220, 60, 440, 56);
        ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 3;
        ctx.strokeRect(canvas.width/2 - 220, 60, 440, 56);
        ctx.fillStyle = "#fde047"; ctx.font = "bold 22px system-ui";
        ctx.fillText(banner, canvas.width/2, 96);
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  </script>
</body>
</html>`;
}

export function downloadWebGameHtml(cfg: PartyGameExportConfig) {
  const html = buildStandaloneWebGameHtml(cfg);
  triggerBlobDownload(
    new Blob([html], { type: "text/html;charset=utf-8" }),
    `${cfg.genre}-web-game.html`
  );
}

/**
 * Generates and downloads a real Desktop Project ZIP ready for Electron or Tauri (Rust).
 */
export async function downloadDesktopProjectZip(cfg: PartyGameExportConfig) {
  const zip = new JSZip();
  const slug = cfg.genre.replace(/[^a-z0-9_-]/gi, "-");
  const webHtml = buildStandaloneWebGameHtml(cfg);

  zip.file("game/index.html", webHtml);
  zip.file("game/game-config.json", JSON.stringify(cfg, null, 2));

  // Electron Desktop wrapper (secure defaults: contextIsolation true, nodeIntegration false)
  zip.file(
    "package.json",
    JSON.stringify(
      {
        name: `${slug}-desktop`,
        version: "1.0.0",
        description: cfg.title,
        main: "electron-main.js",
        scripts: {
          start: "electron .",
          build: "electron-builder",
        },
        devDependencies: {
          electron: "^33.2.0",
          "electron-builder": "^25.1.8",
        },
        build: {
          appId: `com.cartoonstudio.${slug}`,
          productName: cfg.title,
          files: ["electron-main.js", "game/**/*"],
        },
      },
      null,
      2
    )
  );

  zip.file(
    "electron-main.js",
    `const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 760,
    backgroundColor: "#0d111a",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, "game", "index.html"));
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
`
  );

  // Tauri (Rust) native desktop config
  zip.file(
    "src-tauri/tauri.conf.json",
    JSON.stringify(
      {
        productName: cfg.title,
        version: "1.0.0",
        identifier: `com.cartoonstudio.${slug}`,
        build: {
          frontendDist: "../game",
        },
        app: {
          windows: [
            {
              title: cfg.title,
              width: 1120,
              height: 760,
              resizable: true,
            },
          ],
          security: {
            csp: "default-src 'self' 'unsafe-inline'",
          },
        },
      },
      null,
      2
    )
  );

  zip.file(
    "src-tauri/Cargo.toml",
    `[package]
name = "${slug.replace(/-/g, "_")}_desktop"
version = "1.0.0"
edition = "2021"

[dependencies]
tauri = { version = "2", features = [] }
`
  );

  zip.file(
    "README.md",
    `# ${cfg.title} — Desktop Export Bundle

Contains the full playable game (\`game/index.html\`), level configuration (\`game/game-config.json\`), and native launchers for **Electron** and **Tauri (Rust)**.

## Run on Desktop (Electron)
\`\`\`bash
npm install
npm start
\`\`\`

## Package Windows/macOS/Linux Executable
\`\`\`bash
npm run build
\`\`\`

## Build with Tauri (Rust)
Requires Rust + Cargo + Tauri CLI:
\`\`\`bash
cargo install tauri-cli
cargo tauri build
\`\`\`

## Play Directly on Web
Open \`game/index.html\` in any modern browser.
`
  );

  const content = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(content, `${slug}-desktop-bundle.zip`);
}

export function buildOpenApiSpec(cfg: PartyGameExportConfig, origin: string) {
  return {
    openapi: "3.0.3",
    info: {
      title: `${cfg.title} — Party Game API`,
      version: "1.0.0",
      description:
        "REST API specification to publish, fetch, and integrate multi-stage cartoon obstacle games into Unity, Godot, Rust, Mobile, or Web clients.",
    },
    servers: [{ url: origin || "http://localhost:3000" }],
    paths: {
      "/api/party-games/exports": {
        get: {
          summary: "List published party game builds",
          responses: { "200": { description: "Array of published game build summaries" } },
        },
        post: {
          summary: "Publish a new multi-stage game configuration",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
                example: cfg,
              },
            },
          },
          responses: { "201": { description: "Created game API resource with live endpoint URL" } },
        },
      },
      "/api/party-games/exports/{id}": {
        get: {
          summary: "Fetch full level, obstacle, and gameplay JSON for a published game",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: { "200": { description: "Full game configuration JSON" } },
        },
      },
      "/api/party-games/openapi.json": {
        get: {
          summary: "Download this OpenAPI 3.0.3 schema",
          responses: { "200": { description: "OpenAPI JSON" } },
        },
      },
    },
  };
}

export function downloadJsonFile(data: unknown, filename: string) {
  triggerBlobDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    filename
  );
}
