<p align="center">
  <img src="public/logo-banner.svg" alt="RustCanvas Studio — Saql C++17 Atelier" width="820" />
</p>

<h1 align="center">RustCanvas Studio &amp; Saql C++17 Atelier</h1>

<p align="center">
  <strong>A full-stack generative 3D workspace, native C++17 procedural PBR renderer, interactive WebGL 2 e-commerce storefront builder, and companion Rust desktop architecture.</strong>
</p>

<p align="center">
  <em>developed by <strong>slimani salim</strong></em>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Core Modules & Features](#core-modules--features)
  - [1. Main Workspace & 3D Viewport](#1-main-workspace--3d-viewport)
  - [2. Saql C++17 Studio & Interactive 3D Storefronts](#2-saql-c17-studio--interactive-3d-storefronts)
  - [3. Specialized Creative & Technical Studios](#3-specialized-creative--technical-studios)
  - [4. Multi-Provider AI & MCP Agent Layer](#4-multi-provider-ai--mcp-agent-layer)
  - [5. Companion Native Rust Crate (`rust-canvas/`)](#5-companion-native-rust-crate-rust-canvas)
- [Real-World Calibrated 3D Footwear & Products](#real-world-calibrated-3d-footwear--products)
- [Blender-Inspired Procedural BSDF Materials](#blender-inspired-procedural-bsdf-materials)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Compiling the C++17 Engines](#compiling-the-c17-engines)
  - [Running & Building](#running--building)
- [How to Use](#how-to-use)
  - [Using the Main Workspace](#using-the-main-workspace)
  - [Using Saql C++17 Studio](#using-saql-c17-studio)
  - [Building & Exporting Standalone 3D Storefronts](#building--exporting-standalone-3d-storefronts)
  - [Using Pipelines & the Built-in Help Center](#using-pipelines--the-built-in-help-center)
  - [Building the Optional Rust Desktop Crate](#building-the-optional-rust-desktop-crate)
- [API Reference](#api-reference)
- [Brand Identity & Logo Assets](#brand-identity--logo-assets)
- [Troubleshooting](#troubleshooting)
- [Credits](#credits)

---

## Overview

**RustCanvas Studio** is a bilingual (English / Arabic, LTR / RTL) creative 3D and generative production platform built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **WebGL 2**, **Express**, and a native **C++17** procedural geometry & PBR software renderer (**Saql Studio**). It also includes a full companion **Rust** desktop crate (`rust-canvas/`) built around `eframe`, `egui`, `wgpu`, and an MCP tool server.

Key design goals:
- **Zero external raster textures in Saql Studio**: Every mesh, finish, normal map, and studio photography frame is synthesized mathematically in **C++17** (`saql/ai_synth.cpp`, `saql/product.cpp`) and rendered interactively via **WebGL 2** GLSL shaders.
- **Standalone HTML Storefront Export**: Generates self-contained, single-file interactive 3D e-commerce web apps with live orbit/zoom/explode/shake interactions, cart drawer, currency switching, and Arabic/English RTL/LTR support.
- **Multi-Provider AI Failover**: Server-side AI proxy routes support Gemini, NVIDIA NIM (Nemotron, Qwen, ThinkingMachines), Groq, OpenRouter, and Mistral with automatic failover—API keys are never exposed to the client.
- **Modular Multi-Studio Hub**: Combines node-graph composition, 3D viewport capture, procedural terrains/cities/subdivision surfaces, narrative/explainer video tools, graphic & icon atlases, and guided production pipelines.

---

## Core Modules & Features

### 1. Main Workspace & 3D Viewport
- **3-Zone Navigation Bar**: Custom SVG brand mark (`public/logo.svg`), four primary tabs (**Workspace**, **3D Viewport**, **Asset Library**, **Rust Crate**), and a one-click **Capture Viewport** action.
- **Node-Based Generation Canvas**: Create, connect, inspect, compare, undo/redo, persist (`localStorage`), import images, and export individual assets or full JSON workspace bundles.
- **Interactive 3D Viewport**: Orbit/zoom/relight Three.js scene supporting active 3D meshes, Gaussian Splats, and procedural mesh terrains, with turnaround and viewport-pass capture directly into the node graph.
- **Asset Browser & Comparison Modal**: Manage project assets, inspect metadata, and compare renders side by side.
- **Lore Version Control & Pipeline Flows**: Track branches/commits, deploy predefined or custom multi-stage studio pipelines straight onto the generation graph, and save stage completion progress.

### 2. Saql C++17 Studio & Interactive 3D Storefronts
Accessible via the **Saql C++ Studio** toolbar button:
- **3D Stores (Storefront Builder)**: Pick from **9 visual theme palettes** (`luqayma_bloom`, `sada_lavender`, `wathb_ember`, `rajja_coral`, `atelier_noir`, `gallery_ivory`, `nordic_tech`, `oasis_emerald`, `solar_editorial`) and **7 ready-made store presets** (`luqayma_artisan`, `sada_acoustics`, `wathb_athletic`, `concept_all`, `horology_house`, `coffee_home`, `fragrance_eyewear`), customize branding, copy, currency, featured product, and export a **standalone interactive HTML storefront**.
- **3D Stage (Interactive Showcase)**: Real-time **WebGL 2** PBR viewer with mouse/touch orbit, zoom, finish swatch switching, part separation/explode controls, studio lighting, and frame capture directly back into the workspace canvas.
- **AI + C++17 Generator**: Generate new parametric `.cad` specifications via AI or structured archetypes, compile them through `saql/ai_synth.cpp`, export indexed WebGL 2 JSON meshes, and render 4 studio views (`hero`, `profile`, `detail`, `thumb`) at 2× supersampled quality.
- **Catalog & Shopping Bag**: Browse core C++ products plus AI-generated products with variant finishes, specs, and live bag management.
- **Asset Proof (Audit Registry)**: Cryptographic SHA-256 verification table listing every C++-rendered PNG asset, its source (`saql/ai_synth.cpp::<id>` or `saql/product.cpp`), dimensions, and preview thumbnail.

### 3. Specialized Creative & Technical Studios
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

### 4. Multi-Provider AI & MCP Agent Layer
- Integrated **Agent & MCP Panel** backed by Express endpoints (`/api/agent/*`, `/api/mcp/*`, `/api/providers/*`).
- Supports **server-side** failover across configured providers:
  - Google Gemini (`GEMINI_API_KEY`)
  - NVIDIA NIM (`NVIDIA_API_KEY`)
  - Groq (`GROQ_API_KEY`, optional)
  - OpenRouter (`OPENROUTER_API_KEY`, optional)
  - Mistral (`MISTRAL_API_KEY`, optional)
- Model health and live catalog discovery endpoints keep generation resilient against timeouts and rate limits.

### 5. Companion Native Rust Crate (`rust-canvas/`)
A standalone Rust 2021 workspace mirroring the studio architecture (`eframe 0.29`, `egui 0.29`, `wgpu 23.0`, `glam`, `tokio`, `reqwest`):
- Source modules: `main.rs`, `canvas.rs`, `graph.rs`, `viewport3d.rs`, `assets.rs`, `agent_mcp.rs`, `providers.rs`, `mesh_terrain.rs`, `procedural_city.rs`, `subdiv_surfaces.rs`, `megalights.rs`, `broadcast_ar.rs`, `party_games.rs`, `pipeline_flows.rs`, `previz_studio.rs`, `stickman_studio.rs`, `stylized_rig.rs`, `ue59_systems.rs`.
- Inspectable live inside the **Rust Crate** tab in the web app.

---

## Real-World Calibrated 3D Footwear & Products

### Core C++17 Products (`saql/product.cpp` → `public/saql/manifest.json`)
| ID | Product Name |
| --- | --- |
| `chronograph` | Saql Chronograph Mk.I |
| `kettle` | Saql Architectural Kettle |
| `speaker` | Saql Acoustic Monolith |
| `flacon` | Saql Faceted Flacon |
| `lamp` | Saql Cantilever Lamp |
| `eyewear` | Saql Sculpted Frames |

### Parametric & AI C++17 Products (`saql/ai_synth.cpp` → `saql/generated/registry.json`)
Includes `slate_phone` (Titanium Monolith Phone), `candle_atelier` (Atelier Scented Candle), `studio_headphones` (Studio Headphones H4), `glass_bottle` (Rajja Two-Tone Bottle), `earbuds_case` (Mawj One Wireless Earbuds), `runner_shoe` (Wathb Carbon Runner), `artisan_truffle` (Artisan Filled Luqayma), plus custom AI-generated entries.

#### Nike & Adidas Calibrated Proportions (`runner_shoe`)
The `SHOE` procedural generator in `saql/ai_synth.cpp` is calibrated in millimeters to real racing shoe dimensions (Men's US 9 / EU 42.5, inspired by **Nike Vaporfly / Alphafly** and **Adidas Adios Pro**):
- **Total Length**: `300 mm`
- **Outsole Widths**: Heel `~76.4 mm`, Midfoot Waist `~63.6 mm`, Forefoot Ball `~108 mm`
- **Midsole Stack**: `39 mm` heel / `31 mm` forefoot (**8 mm drop**) + `4.2 mm` rubber tread
- **Rocker Curve**: `14 mm` rear heel bevel lift and `34.5 mm` forefoot toe-spring rocker
- **Upper Profile**: `115 mm` Achilles heel peak, smooth C¹ cubic-Bezier open ankle collar cavity, contoured knit tongue, 5-pair criss-cross laces seated directly on the vamp, exposed carbon midfoot propulsion arch, and flush-bonded swept quarter speed-wing emblems.
- **Mesh Integrity**: Outward-wound closed lofts with analytical finite-difference normals for silky-smooth curvature without faceted shadow banding.

---

## Blender-Inspired Procedural BSDF Materials

Both the C++17 software rasterizer (`saql/ai_synth.cpp`) and the live **WebGL 2** shader (`src/components/SaqlStudioModal.tsx` & `src/utils/saqlStorefrontBuilder.ts`) implement 6 physically inspired material models (`matType 0–5`):

| `matType` | Material Class | Characteristics |
| --- | --- | --- |
| `0` | Anisotropic Brushed Titanium & Guilloché | Radial brushed streaks, dual-lobe clearcoat, high metalness |
| `1` | Baked Pastry & Wet Glaze | Voronoi dimpled crust, subsurface scattering, glossy drizzle coat |
| `2` | Engineered Knit & 2×2 Carbon Twill | Soft woven melange upper with velvet sheen, porous EVA foam midsole, diagonal twill carbon outsole |
| `3` | Bead-Blasted Anodized Metal & Plush Leather | Satin metallic flake shell, micro-grained cushion leather, smooth trim rings |
| `4` | Frosted Glass & Condensation | Fresnel rim glow, subsurface nectar tint, Voronoi water droplets, fluted metallic cap |
| `5` | Stoneware Ceramic & Kiln Glaze | Wheel-turned horizontal ridges, mineral speckles, glossy kiln clearcoat |

---

## Project Architecture

```text
.
├── public/
│   ├── logo.svg                # RustCanvas Studio geometric icon & favicon
│   ├── logo-saql.svg           # Saql Atelier faceted gem icon
│   ├── logo-banner.svg         # Wide README header banner
│   └── saql/
│       └── manifest.json       # Core C++17 products, views & asset hashes
├── saql/
│   ├── ai_synth.cpp            # C++17 parametric CAD builder & 2x SS Principled BSDF rasterizer
│   ├── product.cpp             # Core Saql C++17 product renderer
│   ├── render_spec.py          # Spec-to-JSON/PNG pipeline & SHA-256 asset registry helper
│   ├── build.py                # Core build script
│   ├── saqlServer.ts           # Express API routes for Saql generation & media serving
│   ├── views.json              # Camera presets (hero, profile, detail, thumb)
│   ├── build/                  # Compiled C++17 binaries (saql_synth, saql_renderer)
│   └── generated/
│       ├── registry.json       # Generated products catalog & asset proof ledger
│       ├── specs/              # Saved JSON product specifications
│       ├── meshes/             # Exported indexed WebGL 2 JSON meshes
│       └── assets/             # Rendered 2x supersampled PNG views
├── rust-canvas/
│   ├── Cargo.toml              # Companion native Rust crate (eframe/wgpu/tokio)
│   └── src/                    # 18 modular Rust source files
├── src/
│   ├── App.tsx                 # Main studio shell, header, toolbar, tabs & attribution footer
│   ├── main.tsx                # React 19 entry point
│   ├── index.css               # Tailwind CSS v4 styles & typography
│   ├── types.ts                # Shared TypeScript interfaces & AI model catalog
│   ├── components/             # 49 studio modals, panels, viewports & inspectors
│   ├── data/                   # Initial workspace, templates, pipelines & help docs
│   └── utils/                  # WebGL/Three.js engines, CAD archetypes & storefront builder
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
- **g++** with **C++17** support (required to compile/re-compile `saql/ai_synth.cpp`)
- **Python 3** (used by `saql/render_spec.py` to convert PPM frames to PNG and compute SHA-256 hashes; Pillow recommended)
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

### Compiling the C++17 Engines
If you modify `saql/ai_synth.cpp` or want to rebuild the binary manually:
```bash
mkdir -p saql/build
g++ -O3 -std=c++17 saql/ai_synth.cpp -o saql/build/saql_synth
```
To re-render a specific product specification (e.g., `runner_shoe`) into `saql/generated/`:
```bash
python3 saql/render_spec.py saql/generated/specs/runner_shoe.json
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

### Using Saql C++17 Studio
1. Click **Saql C++ Studio** (`استوديو صَقْل (C++)`) on the toolbar.
2. **3D Stage (`المسرح الحر`)**:
   - Drag to orbit the live **WebGL 2** mesh in 360° and scroll to zoom.
   - Click finish swatches to swap procedural PBR materials instantly.
   - Use **Explode / Layers** controls to inspect internal construction (e.g., outsole, midsole, carbon arch, knit upper, tongue, laces).
   - Click **Capture** to send a snapshot straight to the main workspace canvas.
3. **AI + C++17 (`توليد AI + C++17`)**:
   - Describe a new product in Arabic or English (e.g., a running shoe, camera, desk lamp, headphones, perfume bottle).
   - Choose a material preset (`matType 0–5`) and finish palette.
   - Run generation: the server synthesizes a validated `.cad` spec, compiles it through `saql/build/saql_synth`, exports the WebGL 2 mesh, renders 4 studio views, and registers the product in `saql/generated/registry.json`.
4. **Catalog (`الكتالوج`) & Bag (`السلة`)**:
   - Browse all rendered products, compare finishes, add variants to the bag, and test the end-to-end checkout flow.
5. **Asset Proof (`سجل الأصول`)**:
   - Verify the C++ source path, pixel dimensions, and SHA-256 hash of every rendered asset.

### Building & Exporting Standalone 3D Storefronts
1. Inside **Saql C++ Studio**, open the **3D Stores (`المتاجر التفاعلية`)** tab.
2. Select a **Preset** (e.g., *Wathb Athletic*, *Sada Acoustics*, *Luqayma Artisan*, *Horology House*, *Coffee & Home*, *Fragrance & Eyewear*, or *Saql Concept Store*).
3. Customize the **store language** (Arabic RTL / English LTR), **color theme**, **brand name**, **currency**, **shipping/warranty text**, **featured product**, and **enabled products**.
4. Preview interactively right inside the builder—drag to rotate, switch variants, trigger explode/shake interactions, search products, and test the shopping bag drawer.
5. Click **Download HTML** to export a **100% standalone single-file HTML storefront** you can host anywhere with zero backend dependencies.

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

### Saql C++17 Endpoints (`saql/saqlServer.ts`)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/saql/generated` | Lists all generated products in `saql/generated/registry.json` |
| `DELETE` | `/api/saql/generated/:id` | Deletes a generated product and its assets |
| `GET` | `/api/saql/media/meshes/:file` | Serves exported WebGL 2 JSON meshes |
| `GET` | `/api/saql/media/assets/:file` | Serves C++-rendered PNG frames |
| `POST` | `/api/saql/cpp-render` | Compiles/renders a parametric CAD spec via `saql_synth` |
| `POST` | `/api/saql/ai-generate` | AI-generates a `.cad` spec, renders all views & updates registry |

### Workspace, AI & MCP Endpoints (`server.ts`)
- **Providers**: `GET /api/providers/models`, `GET /api/providers/health`
- **Rust Explorer**: `GET /api/rust-files`
- **Agent & Generation**: `POST /api/agent/assist`, `/generate-node`, `/enhance-prompt`, `/generate-images`, `/reconstruct-3d`, `/generate-character-sheet`, `/plan-video-narrative`, `/generate-video-sequence`, `/restyle-viewport`, `/generate-audio`, `/generate-splat`
- **MCP**: `GET /api/mcp/tools`, `POST /api/mcp/execute`
- **Studios & Libraries**: `/api/party-games/*`, `/api/stickman/*`, `/api/pixar/*`, `/api/threejs/*`, `/api/faceless/*`, `/api/opus/*`, `/api/explainer/*`, `/api/graphics/*`, `/api/storymotion/*`

---

## Brand Identity & Logo Assets

All logo marks are crisp, resolution-independent vector SVGs stored under `public/`:
- `public/logo.svg` — **RustCanvas Studio** isometric faceted prism mark (used in the top header, footer, and browser favicon).
- `public/logo-saql.svg` — **Saql Atelier** gold faceted diamond emblem (used in Saql Studio header & footer).
- `public/logo-banner.svg` — Wide README banner combining the emblem, stack badges, and developer credit.

---

## Troubleshooting

- **AI generation timeout / all candidates failed**: Ensure at least one valid API key (`GEMINI_API_KEY`, `NVIDIA_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `MISTRAL_API_KEY`) is configured on the server, then check `GET /api/providers/health`.
- **`saql_synth` not found or outdated**: Recompile using `g++ -O3 -std=c++17 saql/ai_synth.cpp -o saql/build/saql_synth`.
- **Changes not showing in `runner_shoe` or another generated product**: Re-run `python3 saql/render_spec.py saql/generated/specs/<id>.json` and update `saql/generated/registry.json`.
- **WebGL 2 canvas appears blank**: Verify your browser has hardware or software WebGL 2 enabled; exported storefronts automatically fall back to C++17 PNG renders if WebGL 2 is unavailable.
- **TypeScript or build errors**: Run `npm run lint && npm run build` to verify types and bundle integrity.

---

## Credits

<p align="center">
  <strong>developed by slimani salim</strong><br/>
  Built with C++17, WebGL 2, Three.js, React 19, TypeScript, Tailwind CSS v4, Express &amp; Rust (`eframe` / `wgpu`).
</p>
