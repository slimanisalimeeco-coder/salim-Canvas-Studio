<p align="center">
  <img src="public/logo-banner.svg" alt="RustCanvas Studio" width="820" />
</p>

<h1 align="center">RustCanvas Studio</h1>

<p align="center">
  <strong>A full-stack generative 3D creative workspace, node-based generation graph, multi-provider AI &amp; MCP agent hub, and companion Rust desktop architecture.</strong>
</p>

<p align="center">
  <em>developed by <strong>slimani salim</strong></em>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Core Modules & Features](#core-modules--features)
  - [1. Main Workspace & 3D Viewport](#1-main-workspace--3d-viewport)
  - [2. Specialized Creative & Technical Studios](#2-specialized-creative--technical-studios)
  - [3. Multi-Provider AI & MCP Agent Layer](#3-multi-provider-ai--mcp-agent-layer)
  - [4. Companion Native Rust Crate (`rust-canvas/`)](#4-companion-native-rust-crate-rust-canvas)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running & Building](#running--building)
- [How to Use](#how-to-use)
  - [Using the Main Workspace](#using-the-main-workspace)
  - [Using Creative Studios & Asset Libraries](#using-creative-studios--asset-libraries)
  - [Using Pipelines & the Built-in Help Center](#using-pipelines--the-built-in-help-center)
  - [Building the Optional Rust Desktop Crate](#building-the-optional-rust-desktop-crate)
- [API Reference](#api-reference)
- [Brand Identity & Logo Assets](#brand-identity--logo-assets)
- [Troubleshooting](#troubleshooting)
- [Credits](#credits)

---

## Overview

**RustCanvas Studio** is a bilingual (English / Arabic, LTR / RTL) creative 3D and generative production platform built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, and **Express**. It also includes a full companion **Rust** desktop crate (`rust-canvas/`) built around `eframe`, `egui`, `wgpu`, and an MCP tool server.

Key design goals:
- **Unified Node-Graph & 3D Workspace**: Combine interactive Three.js 3D scene composition, viewport capture, node-based generation workflows, side-by-side comparison, and asset management in one interface.
- **Multi-Provider AI Failover**: Server-side AI proxy routes support Gemini, NVIDIA NIM (Nemotron, Qwen, ThinkingMachines), Groq, OpenRouter, and Mistral with automatic failover—API keys are never exposed to the client.
- **Modular Multi-Studio Hub**: Launch specialized creative studios for terrains, cities, subdivision surfaces, stylized animation, narrative/explainer videos, comics, motion collage, GIS map films, and searchable icon/graphic libraries.
- **Local Workspace Persistence**: Graph nodes, edges, branches, and pipeline progress are automatically saved in browser `localStorage`, with import/export support for images and JSON bundles.

---

## Core Modules & Features

### 1. Main Workspace & 3D Viewport
- **3-Zone Navigation Bar**: Custom SVG brand mark (`public/logo.svg`), four primary tabs (**Workspace**, **3D Viewport**, **Asset Library**, **Rust Crate**), and a one-click **Capture Viewport** action.
- **Node-Based Generation Canvas**: Create, connect, inspect, compare, undo/redo, persist (`localStorage`), import images, and export individual assets or full JSON workspace bundles.
- **Interactive 3D Viewport**: Orbit, zoom, and relight a Three.js scene supporting active 3D meshes, Gaussian Splats, and procedural mesh terrains, with turnaround and viewport-pass capture directly into the node graph.
- **Asset Browser & Comparison Modal**: Manage project assets, inspect metadata, and compare renders side by side.
- **Lore Version Control & Pipeline Flows**: Track branches/commits, deploy predefined or custom multi-stage studio pipelines straight onto the generation graph, and save stage completion progress.

### 2. Specialized Creative & Technical Studios
Accessible from the workspace toolbar:
- **Templates & Pipelines**: Ready-made graph templates and cross-studio workflow hubs.
- **Lore & UE 5.9 Tools**: Branching scene management and UE-inspired tool presets.
- **Mesh Terrain**: Procedural heightfield and terrain mesh generation.
- **Broadcast AR**: Augmented reality framing and Free-D camera protocol utilities.
- **Toon Snaps / Pixar 2D / Ghibli / LEGO / 32 Styles**: Stylized character and scene generators.
- **MegaLights**: Real-time lighting studio controls.
- **Party Games**: Cartoon game studio with export archive and OpenAPI spec endpoints.
- **Subdiv Studio**: Catmull-Clark subdivision surface modeling tools.
- **PCG Cities**: Procedural urban block and city generator.
- **3D Previz**: Storyboard blocking and camera previs studio.
- **Stickman, Journalist & Journalist 2 Studios**: Narrative framing, TTS voice sync (`msedge-tts`), and editorial explainers.
- **Three.js / Pixar 3D**: Stylized 3D character, world, and physics scene studio.
- **Opus Explainers / Explainer Studio (133) / 5 Video Styles**: Automated visual explainer and faceless video generators.
- **Comic Studio, Cartoon Story Creator, AI Motion Collage & Motion Collage**: Sequential panel, documentary, and collage storytelling tools.
- **GIS MAP Algeria Film**: Geographic documentary map animation engine for Algeria.
- **Icon Atlas (310+) & Science & Graphics (398+)**: Searchable procedural vector icon and scientific graphic libraries.
- **Help Center**: Interactive bilingual guide and training simulator that launches studios directly.

### 3. Multi-Provider AI & MCP Agent Layer
- Integrated **Agent & MCP Panel** backed by Express endpoints (`/api/agent/*`, `/api/mcp/*`, `/api/providers/*`).
- Supports **server-side** failover across configured providers:
  - Google Gemini (`GEMINI_API_KEY`)
  - NVIDIA NIM (`NVIDIA_API_KEY`)
  - Groq (`GROQ_API_KEY`, optional)
  - OpenRouter (`OPENROUTER_API_KEY`, optional)
  - Mistral (`MISTRAL_API_KEY`, optional)
- Model health and live catalog discovery endpoints keep generation resilient against timeouts and rate limits.

### 4. Companion Native Rust Crate (`rust-canvas/`)
A standalone Rust 2021 workspace mirroring the studio architecture (`eframe 0.29`, `egui 0.29`, `wgpu 23.0`, `glam`, `tokio`, `reqwest`):
- Source modules: `main.rs`, `canvas.rs`, `graph.rs`, `viewport3d.rs`, `assets.rs`, `agent_mcp.rs`, `providers.rs`, `mesh_terrain.rs`, `procedural_city.rs`, `subdiv_surfaces.rs`, `megalights.rs`, `broadcast_ar.rs`, `party_games.rs`, `pipeline_flows.rs`, `previz_studio.rs`, `stickman_studio.rs`, `stylized_rig.rs`, `ue59_systems.rs`.
- Inspectable live inside the **Rust Crate** tab in the web app.

---

## Project Architecture

```text
.
├── public/
│   ├── logo.svg                # RustCanvas Studio geometric icon & favicon
│   └── logo-banner.svg         # Wide README header banner
├── rust-canvas/
│   ├── Cargo.toml              # Companion native Rust crate (eframe/wgpu/tokio)
│   └── src/                    # 18 modular Rust source files
├── src/
│   ├── App.tsx                 # Main studio shell, header, toolbar, tabs & attribution footer
│   ├── main.tsx                # React 19 entry point
│   ├── index.css               # Tailwind CSS v4 styles & typography
│   ├── types.ts                # Shared TypeScript interfaces & AI model catalog
│   ├── components/             # Studio modals, panels, viewports & inspectors
│   ├── data/                   # Initial workspace, templates, pipelines & help docs
│   └── utils/                  # Three.js engines, geometry helpers, audio & media utilities
├── server.ts                   # Express full-stack server with Vite dev middleware
├── index.html                  # HTML entry point with favicon & Arabic/Latin Google Fonts
├── metadata.json               # App metadata & capabilities
├── package.json                # Dependencies & scripts
├── .env.example                # Environment variable template (no secrets)
└── README.md                   # This documentation
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20` (tested on `v22`)
- **npm** (or Bun)
- **Rust & Cargo** *(optional — only needed to build the standalone `rust-canvas/` desktop crate)*

### Installation
```bash
npm install
```

### Environment Variables
Copy `.env.example` to `.env` and fill in only the keys you intend to use. **Never commit real keys or expose them in frontend code.**

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
NVIDIA_API_KEY="MY_NVIDIA_API_KEY"
GROQ_API_KEY=
OPENROUTER_API_KEY=
MISTRAL_API_KEY=
APP_URL="http://localhost:3000"
```

### Running & Building
| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express + Vite full-stack dev server on **port 3000** (`tsx server.ts`) |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run build` | Builds the production frontend bundle (`vite build`) |
| `npm start` | Starts the server in production mode (`node server.ts`) |
| `npm run clean` | Removes build artifacts (`dist`, `server.js`) |

---

## How to Use

### Using the Main Workspace
1. Open the app at `http://localhost:3000`.
2. Switch between **Workspace**, **3D Viewport**, **Asset Library**, and **Rust Crate** in the top navigation bar.
3. Use the **secondary toolbar** to launch any studio module, open **Templates**, toggle **Assets**, **Import** reference images, or **Export** your selected node image / full project JSON bundle.
4. Click **Capture Viewport** in the top-right corner at any time to snapshot the active 3D frame into your node graph.
5. Interact with the **Agent & MCP Panel** to prompt AI assistants, switch providers/models, or invoke MCP workspace tools.
6. All node graph edits and pipeline progress automatically persist in your browser's `localStorage`.

### Using Creative Studios & Asset Libraries
- Launch **Mesh Terrain**, **PCG Cities**, **Subdiv Studio**, **MegaLights**, or **3D Previz** to create procedural environments, subdivision geometry, and camera blocking scenes directly on the canvas.
- Open **Stickman**, **Pixar 2D**, **Ghibli**, **LEGO**, **32 Styles**, **Journalist**, **Journalist 2**, **Three.js / Pixar 3D**, **Comic Studio**, **Cartoon Story Creator**, **Opus Explainers**, **Explainer Studio (133)**, or **AI Motion Collage** to build narrative frames, synchronized audio, and animated explainer sequences.
- Use **Icon Atlas (310+)** and **Science & Graphics (398+)** to search and insert crisp vector assets into your projects or capture frames directly into the graph.

### Using Pipelines & the Built-in Help Center
- Click **Pipelines** to run structured multi-studio workflows, track completed stages, or save custom pipelines and deploy them onto the canvas.
- Click **Help** to explore the bilingual beginner guide and interactive simulator.

### Building the Optional Rust Desktop Crate
```bash
cd rust-canvas
cargo build --release
cargo run
```

---

## API Reference

- **Providers**: `GET /api/providers/models`, `GET /api/providers/health`
- **Rust Explorer**: `GET /api/rust-files`
- **Agent & Generation**: `POST /api/agent/assist`, `/generate-node`, `/enhance-prompt`, `/generate-images`, `/reconstruct-3d`, `/generate-character-sheet`, `/plan-video-narrative`, `/generate-video-sequence`, `/restyle-viewport`, `/generate-audio`, `/generate-splat`
- **MCP**: `GET /api/mcp/tools`, `POST /api/mcp/execute`
- **Studios & Libraries**: `/api/party-games/*`, `/api/stickman/*`, `/api/pixar/*`, `/api/threejs/*`, `/api/faceless/*`, `/api/opus/*`, `/api/explainer/*`, `/api/graphics/*`, `/api/storymotion/*`

---

## Brand Identity & Logo Assets

All logo marks are crisp, resolution-independent vector SVGs stored under `public/`:
- `public/logo.svg` — **RustCanvas Studio** isometric faceted prism mark (used in the top header, footer, and browser favicon).
- `public/logo-banner.svg` — Wide README banner combining the emblem, stack badges, and developer credit.

---

## Troubleshooting

- **AI generation timeout / all candidates failed**: Ensure at least one valid API key (`GEMINI_API_KEY`, `NVIDIA_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `MISTRAL_API_KEY`) is configured on the server, then check `GET /api/providers/health`.
- **3D viewport appears blank**: Verify your browser has hardware or software WebGL enabled.
- **TypeScript or build errors**: Run `npm run lint && npm run build` to verify types and bundle integrity.

---

## Credits

<p align="center">
  <strong>developed by slimani salim</strong><br/>
  Built with React 19, TypeScript, Tailwind CSS v4, Three.js, Express &amp; Rust (`eframe` / `wgpu`).
</p>
