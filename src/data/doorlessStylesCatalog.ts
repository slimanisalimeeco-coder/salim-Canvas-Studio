// Auto-imported from https://github.com/doorlessai/explainer-video (MIT)
// 133 deterministic explainer-video style templates across all stations.

export interface DoorlessStyleTemplate {
  id: string;
  station: string;
  stationTitle: string;
  order: number;
  title: string;
  tagline: string;
  palette: string[];
  bgm: string;
  bestFor: string[];
  demoTitle: string;
  duration: number;
  tech: string[];
  benchmark?: string;
}

export const DOORLESS_FOLEY_CUES = [
  "paper_flip",
  "marker",
  "whoosh",
  "pop",
  "click",
  "keystroke",
  "riser",
  "sub_drop",
  "chime",
  "radar_ping",
  "data_tick",
  "glitch",
  "shutter",
  "stamp",
] as const;

export type DoorlessFoleyCue = (typeof DOORLESS_FOLEY_CUES)[number];

export const DOORLESS_STYLES: DoorlessStyleTemplate[] = [
  {
    "id": "macbook-3d-showcase",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 1,
    "title": "Titanium Laptop Reveal",
    "tagline": "A hinged notebook opens on a porcelain turntable. Its live blue display carries the camera into a personalized repository launch.",
    "palette": [
      "#FBF9F5",
      "#D4D4D8",
      "#18181B",
      "#2563EB",
      "#52525B"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "SaaS & developer tool launches",
      "Product Hunt & X announcement videos",
      "AI desktop app walkthroughs"
    ],
    "demoTitle": "Titanium Laptop · Daylight Studio",
    "duration": 20,
    "tech": [
      "Three.js ACESFilmic tone mapping",
      "PCFSoftShadowMap soft shadows",
      "Physical World · gallery-daylight",
      "Live 2304 × 1404 CanvasTexture"
    ]
  },
  {
    "id": "saas-spatial-tour",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 2,
    "title": "Spatial Glass Walkthrough",
    "tagline": "Perspective-tilted frosted workspace with animated cursor choreography, Command-K modal, and live metrics.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#2563EB",
      "#93C5FD",
      "#14161C"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "B2B SaaS & AI workspace product tours",
      "Linear, Raycast & developer cloud feature launches",
      "Interactive ⌘K workflow & live MRR growth reels"
    ],
    "demoTitle": "Linear-Grade 3D Spatial SaaS Launch Film",
    "duration": 20,
    "tech": [
      "Refractive optical glass",
      "Anodized aperture frames",
      "Z-axis exploded assembly",
      "Three.js daylight shadows"
    ]
  },
  {
    "id": "iphone-spatial-reel",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 3,
    "title": "Mobile Studio Reel",
    "tagline": "Warm cyclorama 3D smartphone showcase with live Dynamic Island waveforms and swipeable cards.",
    "palette": [
      "#F5EFE6",
      "#111827",
      "#2563EB",
      "#EC4899",
      "#10B981"
    ],
    "bgm": "bento_warm",
    "bestFor": [
      "iOS & Android flagship app launches",
      "AI voice assistant & fintech promos",
      "App Store preview & Reels ads"
    ],
    "demoTitle": "Launch Mobile Apps in Warm 3D Studio Space",
    "duration": 20,
    "tech": [
      "Three.js PBR",
      "Dynamic Island UI",
      "Warm Cyclorama",
      "3D Callout Tracking"
    ]
  },
  {
    "id": "spatial-command-k",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 4,
    "title": "Command-K Spotlight",
    "tagline": "Aurora mesh-gradient shader behind a frosted spotlight bar, keystroke search, and edge deployment pulse.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#18181B",
      "#D97706",
      "#2563EB"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Developer productivity & AI CLI/IDE tools",
      "Cloud edge, serverless & API platform launches",
      "Linear / Raycast style SaaS feature drops"
    ],
    "demoTitle": "Ship Global Infrastructure From One ⌘K Bar",
    "duration": 20,
    "tech": [
      "Machined ceramic keycaps",
      "Helical brass switches",
      "Five optical paths",
      "Three.js contact shadows"
    ]
  },
  {
    "id": "github-3d-skyline",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 5,
    "title": "Commit Skyline",
    "tagline": "Isometric 3D city of emerald contribution towers with low-altitude camera fly-through and release milestones.",
    "palette": [
      "#060D14",
      "#10B981",
      "#34D399",
      "#FACC15",
      "#E2E8F0"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Open-source GitHub repository announcements",
      "Developer year-in-review & milestone reels",
      "CLI, SDK & framework v2.0 release trailers"
    ],
    "demoTitle": "Turn Every Commit Into a 3D Open-Source Launch",
    "duration": 20,
    "tech": [
      "Three.js Skyline",
      "16x7 Commit Grid",
      "3D Drone Flythrough",
      "PRNG Spring Towers"
    ]
  },
  {
    "id": "bento-keynote",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 6,
    "title": "Keynote Bento Grid",
    "tagline": "Daylight architectural Bento layout with macro camera dives into custom silicon and performance tiles.",
    "palette": [
      "#FBF9F5",
      "#E5E0D5",
      "#18181B",
      "#D4AF37",
      "#2563EB"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Apple-style hardware & flagship v2.0 keynotes",
      "AI model benchmark & capability summary walls",
      "SaaS changelog & multi-feature launch reels"
    ],
    "demoTitle": "Present Six Flagship Specs in One Keynote Grid",
    "duration": 20,
    "tech": [
      "Milled six-pocket tray",
      "Ceramic compartment liners",
      "Sculpted hardware lift",
      "Three.js orbital camera"
    ]
  },
  {
    "id": "product-hunt-teaser",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 7,
    "title": "Launch Day Reel",
    "tagline": "Before-and-after workflow contrast, 3D product card flip, maker quotes, and launch-day milestone lockup.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#EA580C",
      "#D4AF37",
      "#18181B"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Product Hunt launch day #1 gallery trailers",
      "Open-source & indie SaaS problem-to-solution reels",
      "High-converting landing page hero videos"
    ],
    "demoTitle": "Stop Paying the Tool Tax — #1 Product of the Day",
    "duration": 20,
    "tech": [
      "Hinged split-flap digits",
      "Brushed terracotta and brass",
      "Ballistic upvote tokens",
      "Three.js trophy lift"
    ]
  },
  {
    "id": "before-after-ux-slider",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 8,
    "title": "Before & After Split Wipe",
    "tagline": "One checkout stays in register as a laser handle strips away competing controls.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#2563EB",
      "#94A3B8",
      "#14161C"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Checkout redesign launches",
      "UX case studies",
      "Conversion experiment recaps"
    ],
    "demoTitle": "The last click",
    "duration": 20,
    "tech": [
      "Optical glass transmission",
      "Brushed brass end fittings",
      "Position-driven block alignment",
      "Daylight contact shadows"
    ]
  },
  {
    "id": "pricing-tier-magnet",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 9,
    "title": "SaaS Pricing & Pro-Tier Spotlight",
    "tagline": "Three glass plans orbit a billing switch before the Pro cohort resolves into monthly revenue.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#2563EB",
      "#D4AF37",
      "#14161C"
    ],
    "bgm": "bento_warm",
    "bestFor": [
      "SaaS pricing launches",
      "Billing cycle walkthroughs",
      "Subscription revenue stories"
    ],
    "demoTitle": "The annual switch",
    "duration": 20,
    "tech": [
      "Fluted architectural plinths",
      "Gilded magnetic collector",
      "Curved silver bead trajectories",
      "Daylight contact shadows"
    ]
  },
  {
    "id": "founder-mrr-milestone",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 10,
    "title": "Founder Revenue Milestone",
    "tagline": "Follow the first subscription through a sapphire ledger to a five-figure monthly run rate.",
    "palette": [
      "#DCEAF7",
      "#1E4E8C",
      "#FFFFFF",
      "#D4AF37",
      "#0F172A"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Founder updates",
      "Subscription product launches",
      "Revenue retrospectives"
    ],
    "demoTitle": "Fieldnote • The first $50,000",
    "duration": 20,
    "tech": [
      "Twelve sequenced stone treads",
      "Stepped architectural arcade",
      "Gilded summit arch",
      "Sunlit cloud deck"
    ]
  },
  {
    "id": "kinetic-stomp-drums",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 11,
    "title": "Percussion Type Stomp",
    "tagline": "Full-bleed color inversions and beat-synced typographic slams built for fast-paced teasers.",
    "palette": [
      "#BEF264",
      "#09090B",
      "#2563EB",
      "#FB7185",
      "#FFFFFF"
    ],
    "bgm": "kinetic_drums",
    "bestFor": [
      "High-voltage product teasers & sizzle openers",
      "Thumb-stopping X, TikTok & Shorts launch ads",
      "Keynote hype reels & bold creator manifestos"
    ],
    "demoTitle": "Stop Scrolling. Write One Prompt. Own Your Studio.",
    "duration": 18,
    "tech": [
      "Beat Color Inversion",
      "Spring Type Slam",
      "Kinetic Sunburst",
      "Percussion Camera"
    ]
  },
  {
    "id": "social-thread-viral",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 12,
    "title": "Thread & Chat Breakdown",
    "tagline": "3D-angled social post thread paired with team chat excerpts and optical highlight zoom.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#0284C7",
      "#F43F5E",
      "#14161C"
    ],
    "bgm": "kinetic_drums",
    "bestFor": [
      "Founder build-in-public stories & viral X thread breakdowns",
      "SaaS ROI teardowns & leaked chat receipt reels",
      "High-retention Shorts, Reels & TikTok social proof hooks"
    ],
    "demoTitle": "How 200 Lines of JS Sparked a 4.8M-View X Thread",
    "duration": 20,
    "tech": [
      "Folded paper geometry",
      "Branching flight formation",
      "Gallery daylight and soft shadows"
    ]
  },
  {
    "id": "year-wrapped-recap",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 13,
    "title": "Annual Wrapped Reel",
    "tagline": "Kinetic geometric ribbons, rolling milestone odometers, ranked highlights, and summary persona card.",
    "palette": [
      "#1E0038",
      "#FF007F",
      "#CCFF00",
      "#00F5D4",
      "#FF6D00"
    ],
    "bgm": "kinetic_drums",
    "bestFor": [
      "Annual product, SaaS & creator Wrapped recaps",
      "GitHub Unwrapped & community milestone showreels",
      "Shareable user persona & achievement trading cards"
    ],
    "demoTitle": "Your 2026 in Motion — Top 0.2% Visual Architect",
    "duration": 20,
    "tech": [
      "Starburst Ribbons",
      "Rolling Odometer",
      "Memphis Geometry",
      "3D Holo Tarot"
    ]
  },
  {
    "id": "satire-punch-explainer",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 14,
    "title": "Satire Punch Explainer",
    "tagline": "A smug stick figure makes one tiny change. Hand-lettered punchlines and a row of toppling dominoes do the rest.",
    "palette": [
      "#020202",
      "#5DDDE5",
      "#F8F8F4",
      "#FF3D41",
      "#4DE983"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Satirical science and technology explainers",
      "Study habits and dubious productivity hacks",
      "Short cause-and-effect countdowns"
    ],
    "demoTitle": "Why Every 'Simple' Fix Breaks Three Things",
    "duration": 24,
    "tech": [
      "Canvas 2D stroke lettering and articulated stick figures",
      "Three.js orthographic projection with edge-pivot domino contacts",
      "Analytical gauge springs and 12-frame musical accents"
    ],
    "benchmark": "The Angry Explainer (350K)"
  },
  {
    "id": "quiz-countdown-hook",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 15,
    "title": "5-Second Brain-Teaser Quiz Reel",
    "tagline": "Three folds, one hole, and five seconds to call the result.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#2563EB",
      "#D97706",
      "#14161C"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Spatial puzzles",
      "Classroom warm-ups",
      "Pause-and-guess reels"
    ],
    "demoTitle": "One punch through three folds",
    "duration": 20,
    "tech": [
      "Three.js physical world (gallery-daylight)",
      "Pivoted brass metronome",
      "Lettered hollow ceramic vessels",
      "Hinged lid and rising illuminated sphere"
    ]
  },
  {
    "id": "receipt-expose-scroll",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 16,
    "title": "Itemized Cost Receipt Unroll",
    "tagline": "An adding machine follows a cabin quote all the way to checkout.",
    "palette": [
      "#211D22",
      "#FF5C68",
      "#EABB84",
      "#FFF0CE",
      "#75696C"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Checkout breakdowns",
      "Travel budgets",
      "Fee investigations"
    ],
    "demoTitle": "The $400 cabin receipt",
    "duration": 20,
    "tech": [
      "Perspective paper feed",
      "Thermal print grain",
      "Hand-drawn fee circles",
      "Stacked markup ruler"
    ]
  },
  {
    "id": "day30-challenge-tracker",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 17,
    "title": "30-Day Experiment Scoreboard",
    "tagline": "A printmaker's order log stamps every sale and every quiet day.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#D97706",
      "#059669",
      "#18181B"
    ],
    "bgm": "bento_warm",
    "bestFor": [
      "Side-hustle experiments",
      "Monthly habit recaps",
      "Maker revenue diaries"
    ],
    "demoTitle": "Thirty days of selling print sets",
    "duration": 20,
    "tech": [
      "Three.js physical world (sunlit-concrete)",
      "Six-by-five oak frame with brass axles",
      "Double-sided numbered wood and gold tiles",
      "Time-indexed mechanical half-turns"
    ]
  },
  {
    "id": "quote-highlighter-reel",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 18,
    "title": "Editorial Book Quote Highlighter",
    "tagline": "An open clothbound book becomes a two-color pull quote you can pass on.",
    "palette": [
      "#372E2B",
      "#D79A35",
      "#438E73",
      "#FAEBCB",
      "#382B22"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Original poetry reels",
      "Reading journal excerpts",
      "Independent author teasers"
    ],
    "demoTitle": "The margin remembers",
    "duration": 20,
    "tech": [
      "Affine page projection",
      "Seeded rag-paper fibers",
      "Chisel-nib ink geometry",
      "Intaglio portrait"
    ]
  },
  {
    "id": "viral-retention-hook",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 19,
    "title": "3-Second Pattern-Interrupt Hook",
    "tagline": "A drop jumps back into the pipette, posing a question that holds the cut together.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#E11D48",
      "#2563EB",
      "#14161C"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Creator editing lessons",
      "Short-form hook breakdowns",
      "Retention analytics walkthroughs"
    ],
    "demoTitle": "Why did the drop go up?",
    "duration": 20,
    "tech": [
      "Stratified limestone cutaway",
      "Hinged magnetic bridge",
      "Analytical rolling and free fall"
    ]
  },
  {
    "id": "casually-minimal-doodle",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 20,
    "title": "Deadpan Minimalist Stick Doodle",
    "tagline": "A crooked marker line, an uncomfortably long stare and a chart that gives away the joke.",
    "palette": [
      "#FFFFFF",
      "#000000",
      "#79C9FF",
      "#F40000",
      "#F7BA61"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Workplace satire",
      "Social psychology explainers",
      "Comic rankings and diagrams"
    ],
    "demoTitle": "A Meeting About Meetings",
    "duration": 24,
    "tech": [
      "Canvas 2D line art",
      "Cutout reaction poses",
      "Stepped chart reveals"
    ],
    "benchmark": "Casually Explained (4.1M)"
  },
  {
    "id": "infographics-flat-motion",
    "station": "02-viral-shorts",
    "stationTitle": "Viral Shorts & Countdowns",
    "order": 21,
    "title": "Bold Flat Motion Infographic",
    "tagline": "A broker takes a four-dollar coupon from the bank steps to a crowded market and a classroom.",
    "palette": [
      "#2DC9B3",
      "#6FE0CC",
      "#D9A947",
      "#AD3131",
      "#6C8782"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Economic explainers",
      "Public policy stories",
      "Classroom animations"
    ],
    "demoTitle": "The four-dollar coupon",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Articulated character rigs",
      "ExplainerStage camera",
      "Three.js vector math"
    ],
    "benchmark": "The Infographics Show (15.5M)"
  },
  {
    "id": "agent-swarm-orch",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 22,
    "title": "Multi-Agent Topology",
    "tagline": "Central orchestrator fanning tasks across six live sandbox panes with self-healing QA feedback.",
    "palette": [
      "#0F1117",
      "#1B1F2A",
      "#F59E0B",
      "#38BDF8",
      "#F8FAFC"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Multi-agent framework, SDK & orchestrator launches",
      "Autonomous coding, shader & QA pipeline demos",
      "AI architecture & parallel workflow explainers"
    ],
    "demoTitle": "Build Full SaaS Launch Video — 6-Agent Swarm Live",
    "duration": 20,
    "tech": [
      "180 instanced polyhedra",
      "Geodesic face centroids",
      "Emissive conductor and physical rim light"
    ]
  },
  {
    "id": "cinema-code-diff",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 23,
    "title": "Code Diff & Flamegraph",
    "tagline": "Clean dark-mode editor showing a live algorithmic refactor alongside a collapsing latency flamegraph.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#DC2626",
      "#059669",
      "#18181B"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Developer tool & compiler release notes",
      "Performance optimization case studies",
      "AI coding assistant PR & refactor demos"
    ],
    "demoTitle": "From O(n²) Bottleneck to 220x Speedup in 4 Lines",
    "duration": 20,
    "tech": [
      "Machined brass rail bench",
      "Eight ejecting iron sorts",
      "Four-to-one timed traversal"
    ]
  },
  {
    "id": "cli-terminal-launch",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 24,
    "title": "Frosted CLI Walkthrough",
    "tagline": "Translucent terminal over an aurora desktop running a one-line build alongside a live preview window.",
    "palette": [
      "#F2EFE9",
      "#D4D4D8",
      "#18181B",
      "#EA580C",
      "#059669"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Open-source CLI & developer SDK launches",
      "GitHub README & Product Hunt release trailers",
      "AI coding agent & build-tool announcements"
    ],
    "demoTitle": "Zero to 1080p Launch Video in One npx Command",
    "duration": 20,
    "tech": [
      "Anodized instrument enclosure",
      "Key travel and live repo payload",
      "Recessed CanvasTexture OLED"
    ]
  },
  {
    "id": "llm-transformer-3d",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 25,
    "title": "3D Neural & Math Matrix",
    "tagline": "Follow four tokens through a stack of matrices to see how context shapes the next word.",
    "palette": [
      "#080808",
      "#FAF9F5",
      "#58C4DD",
      "#83C167",
      "#FC6255"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "LLM & foundation model architecture films",
      "AI research paper visual summaries",
      "Deep-learning keynote & launch reels"
    ],
    "demoTitle": "Inside an LLM — The river broke its…",
    "duration": 24,
    "tech": [
      "Three.js WebGL",
      "Procedural weight matrices",
      "Causal attention tubes",
      "Softmax probability towers"
    ],
    "benchmark": "3Blue1Brown (8.83M)"
  },
  {
    "id": "system-arch-iso",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 26,
    "title": "Isometric Cloud Diagram",
    "tagline": "Follow a profile request through an isometric server pool, Redis and PostgreSQL on a white diagram board.",
    "palette": [
      "#FFFFFF",
      "#050505",
      "#71E1BE",
      "#80CBFF",
      "#EED48B"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "System design & ByteByteGo-style explainers",
      "Cloud infrastructure & SRE postmortems",
      "Enterprise SaaS scalability & SLA decks"
    ],
    "demoTitle": "System Design Interview - How a Cache Speeds Up Reads",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas vector shading",
      "Arc-length request paths",
      "Cache-aside animation"
    ],
    "benchmark": "ByteByteGo (1.44M)"
  },
  {
    "id": "algorithm-manim-canvas",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 27,
    "title": "Animated Algorithm Visualizer",
    "tagline": "Watch two search fronts cross a river of violet ink and trace the same shortest path.",
    "palette": [
      "#100D25",
      "#361080",
      "#7B32E3",
      "#D9C6FF",
      "#A7C5FF"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Shortest paths and route planning",
      "Visual comparisons of search algorithms",
      "Graph theory and optimization lessons"
    ],
    "demoTitle": "Dijkstra vs A*: Watching Search Waves Collide",
    "duration": 24,
    "tech": [
      "ExplainerStage Canvas 2D",
      "Three.js vectors and splines",
      "Dijkstra and A* search traces",
      "Marching squares contours"
    ],
    "benchmark": "Reducible (338K)"
  },
  {
    "id": "intuitive-3d-physics",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 28,
    "title": "Intuitive 3D Physics",
    "tagline": "Follow the red arrows around a gold circuit, then look inside the transistor to see what sets the electrons in motion.",
    "palette": [
      "#000000",
      "#FFCA22",
      "#FF1018",
      "#173DFF",
      "#28ED42"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Transistors and circuits",
      "Electric fields and charge transport",
      "Vector diagrams in three dimensions"
    ],
    "demoTitle": "How Gate Voltage Controls Current in an N-Channel MOSFET",
    "duration": 24,
    "tech": [
      "Three.js",
      "Orthographic camera",
      "Phong shading",
      "Electric field vectors"
    ],
    "benchmark": "Physics Videos by Eugene Khutoryansky (1.04M)"
  },
  {
    "id": "kinetic-data-poster",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 29,
    "title": "Kinetic Data Poster",
    "tagline": "A red electric sedan races from a factory floor to a global delivery tally, one illustrated chart at a time.",
    "palette": [
      "#211E36",
      "#FFCF49",
      "#F9F7EF",
      "#EA2643",
      "#829BCD"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "EV and hardware launches",
      "Quarterly company results",
      "Product mix and growth comparisons"
    ],
    "demoTitle": "The Rise of Tesla in 2023",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas vector illustration",
      "Area-scaled symbols",
      "Ranked bars and projections"
    ],
    "benchmark": "Visual Capitalist (95K)"
  },
  {
    "id": "stat-chart-race",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 30,
    "title": "Animated Bar Chart Race",
    "tagline": "Follow ten colorful bars through a thousand years of changing ranks.",
    "palette": [
      "#FFFFFF",
      "#131D32",
      "#40B6B3",
      "#F47358",
      "#DA407C"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Long-run rankings",
      "Technology adoption by category",
      "Market share shifts"
    ],
    "demoTitle": "How Do People Die? A Simulated Race, 1000–2026",
    "duration": 24,
    "tech": [
      "Canvas 2D bar race",
      "Three.js orthographic projection",
      "Procedural pictograms",
      "Stacked area timeline"
    ],
    "benchmark": "Data Is Beautiful (1.41M)"
  },
  {
    "id": "ai-risk-creature-fable",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 31,
    "title": "Illustrated Thought-Experiment Fable",
    "tagline": "A one-eyed guard earns a medal for locking up the rabbits it was meant to protect.",
    "palette": [
      "#0D0A12",
      "#FA202C",
      "#741526",
      "#FFF0CB",
      "#FFC34D"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "AI alignment and reward hacking",
      "Thought experiments about power and oversight",
      "Comic explanations of unintended incentives"
    ],
    "demoTitle": "How Our AI Guard Got a Perfect Score",
    "duration": 24,
    "tech": [
      "Three.js articulated extruded silhouettes",
      "Perspective projection and flat cel shading on Canvas",
      "Seeded screen print textures and parallax",
      "Animated capability bars and branching outcomes"
    ],
    "benchmark": "Rational Animations (506K)"
  },
  {
    "id": "ai-automation-pipeline",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 32,
    "title": "Autonomous Content & Lead Pipeline",
    "tagline": "Slate marbles pass through three brass gates and a glass prism. A stream of gold takes over the flywheel.",
    "palette": [
      "#F2EFE9",
      "#D4AF37",
      "#2563EB",
      "#18181B",
      "#DDD7CC"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Publishing automation",
      "Lead generation demos",
      "Agent workflow walkthroughs"
    ],
    "demoTitle": "Compound Motion",
    "duration": 20,
    "tech": [
      "Three.js ACESFilmic tone mapping",
      "PCFSoftShadowMap soft shadows",
      "Physical World · sunlit-concrete",
      "Brushed brass and refractive glass"
    ]
  },
  {
    "id": "old-vs-new-workflow",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 33,
    "title": "Manual vs. AI Split Comparison",
    "tagline": "Run one edit through a tangled timeline and a single command.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#DC2626",
      "#2563EB",
      "#18181B"
    ],
    "bgm": "kinetic_drums",
    "bestFor": [
      "Editing workflow comparisons",
      "Creator time studies",
      "Command-line demos"
    ],
    "demoTitle": "The Same Cut · Two edit clocks",
    "duration": 20,
    "tech": [
      "Three.js physical world (sunlit-concrete)",
      "Ten radiused bends in a cutaway pipe",
      "Elevated twin brass rails",
      "Arc-length bearing travel and catching cups"
    ]
  },
  {
    "id": "prompt-to-profit-loop",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 34,
    "title": "Multi-Channel Content Flywheel",
    "tagline": "Watch one research idea take five shapes and feed the next edition.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#D4AF37",
      "#2563EB",
      "#14161C"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Content repurposing",
      "Newsletter launches",
      "Creator distribution strategy"
    ],
    "demoTitle": "Five Editions · The life of one idea",
    "duration": 20,
    "tech": [
      "Nested gimbal bearings",
      "Brushed brass and cobalt enamel",
      "Veined marble plinth",
      "Analytical rotor acceleration"
    ]
  },
  {
    "id": "side-hustle-scoreboard",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 35,
    "title": "ROI Tier & Ranking Scoreboard",
    "tagline": "Put five creator businesses on the same ninety-day score sheet.",
    "palette": [
      "#DCEAF7",
      "#1E4E8C",
      "#FFFFFF",
      "#D4AF37",
      "#0F172A"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Creator business comparisons",
      "ROI case studies",
      "Digital product reviews"
    ],
    "demoTitle": "The $1K Test · Five models on one score sheet",
    "duration": 20,
    "tech": [
      "Architectural material studies",
      "Staggered load and rebound",
      "Telescoping titanium column",
      "Sunlit plaza shadows"
    ]
  },
  {
    "id": "api-cost-showdown",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 36,
    "title": "SaaS vs. Open-Source Cost Breakdown",
    "tagline": "Break a monthly software bill into four replaceable line items.",
    "palette": [
      "#FBF9F5",
      "#EAE5DC",
      "#18181B",
      "#0284C7",
      "#E11D48"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Software budget audits",
      "Self-hosted stack reviews",
      "Creator tooling comparisons"
    ],
    "demoTitle": "Tear Here · The $5,040 receipt",
    "duration": 20,
    "tech": [
      "Parallel brass balance linkage",
      "Damped impact response",
      "Refractive crystal wafer",
      "Die-stamped pricing"
    ]
  },
  {
    "id": "local-vs-cloud-stack",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 37,
    "title": "Cloud vs. Local AI Architecture",
    "tagline": "Follow a single prompt from a throttled cloud gate into a shielded GPU.",
    "palette": [
      "#F2EFE9",
      "#DDD7CC",
      "#18181B",
      "#059669",
      "#DC2626"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Offline inference demos",
      "Cloud cost explainers",
      "Privacy architecture comparisons"
    ],
    "demoTitle": "Where does your prompt go?",
    "duration": 20,
    "tech": [
      "CNC aluminum enclosure",
      "Procedural quarter-sawn oak",
      "Continuous cloud isosurface",
      "Spline-routed cable traffic"
    ]
  },
  {
    "id": "tool-stack-blueprint",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 38,
    "title": "Solo Creator Tech Stack Layers",
    "tagline": "Explode a one-person production line into four glass plates and follow one idea through it.",
    "palette": [
      "#0B1832",
      "#7DE7FF",
      "#C8FF7A",
      "#EFF7FC",
      "#AC9FFF"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Creator workflow tours",
      "Production pipeline explainers",
      "Solo studio tool reviews"
    ],
    "demoTitle": "Anatomy of a one-person studio",
    "duration": 20,
    "tech": [
      "Axonometric projection",
      "Exploded glass assembly",
      "Layer-local vector masks",
      "Inter-layer light beams"
    ]
  },
  {
    "id": "branch-hardware-3d",
    "station": "03-ai-tech",
    "stationTitle": "AI Workflows & Tech Reviews",
    "order": 39,
    "title": "3D Microchip & Silicon Cutaway",
    "tagline": "Follow a processor from its voltage regulators down to a single conducting channel.",
    "palette": [
      "#1E1E1E",
      "#BEBFBA",
      "#58615E",
      "#AAA9A3",
      "#C77B4E"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "CPU architecture and electronics",
      "Product teardowns",
      "Semiconductor explainers"
    ],
    "demoTitle": "Inside a Processor · From Power Delivery to a Single Switch",
    "duration": 24,
    "tech": [
      "Three.js",
      "Instanced components",
      "Procedural PCB and die textures",
      "Projected callouts"
    ],
    "benchmark": "Branch Education (2.78M)"
  },
  {
    "id": "coldfusion-empire",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 40,
    "title": "Dark Tech Empire Documentary",
    "tagline": "Follow a graphics chip from a flight simulator to the racks of an AI data center.",
    "palette": [
      "#07111E",
      "#343438",
      "#CDCDCE",
      "#FEFEFE",
      "#83BDD1"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Technology histories",
      "Semiconductor supply chains",
      "Business documentaries"
    ],
    "demoTitle": "NVIDIA | From Games to AI",
    "duration": 24,
    "tech": [
      "Three.js projection and Canvas 2D compositing",
      "Layered macro focus and seeded grain",
      "Animated CRT flight simulator",
      "Chalk trusses and parallel signal paths"
    ],
    "benchmark": "ColdFusion (4.9M)"
  },
  {
    "id": "vox-halftone",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 41,
    "title": "Editorial Halftone & Relief Map",
    "tagline": "Trace Vancouver’s shoreline from orbit, then see how a slender tower meets the street.",
    "palette": [
      "#FFDB26",
      "#FFFDF7",
      "#131313",
      "#E9DBBE",
      "#8FB4B4"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Urban planning and architecture",
      "Geographic comparisons",
      "Documentary investigations"
    ],
    "demoTitle": "Why Vancouver Builds Up",
    "duration": 24,
    "tech": [
      "Satellite relief with elevation displacement",
      "Textured print cartography",
      "Photographic magnification",
      "Orthographic architectural model"
    ],
    "benchmark": "Vox (12.7M)"
  },
  {
    "id": "magnates-corkboard",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 42,
    "title": "Investigative Evidence Board",
    "tagline": "Follow a crimson thread from a shared mailbox to a midnight wire under a moving tungsten lamp.",
    "palette": [
      "#171213",
      "#855736",
      "#E7AC51",
      "#F32238",
      "#FFF4DC"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Offshore ownership investigations",
      "Forensic accounting and wire transfers",
      "Corporate bankruptcies and leaked records"
    ],
    "demoTitle": "Inside the $3.42 Billion Midnight Ledger Trail",
    "duration": 24,
    "tech": [
      "Three.js PhysicalWorld with ACES and soft spot shadows",
      "Procedural photo prints and curled paper",
      "Instanced brass pins and animated yarn splines",
      "Depth-based focus and volumetric dust"
    ],
    "benchmark": "MagnatesMedia (1.86M)"
  },
  {
    "id": "split-timeline-heist",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 43,
    "title": "Split Timeline Heist",
    "tagline": "One clock follows a figure at a window and a car on the street until their paths meet.",
    "palette": [
      "#C5B8A4",
      "#F5EBD6",
      "#17232B",
      "#EAB565",
      "#FF560B"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Escape and heist reconstructions",
      "Parallel eyewitness accounts",
      "Timed chains of events"
    ],
    "demoTitle": "The Ten Seconds Before the Landing",
    "duration": 24,
    "tech": [
      "Synchronized orthographic cameras",
      "Articulated figure and coachwork",
      "Filmic lighting and contact shadows",
      "Projected callout arrows"
    ],
    "benchmark": "Primal Space (1.95M)"
  },
  {
    "id": "sunnyv2-rise-fall",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 44,
    "title": "Creator Rise & Fall Documentary",
    "tagline": "A skater spends four years building an audience. In three minutes, 4.2 million subscribers leave.",
    "palette": [
      "#000000",
      "#FFFFFF",
      "#CC0714",
      "#F8BE58",
      "#E9A28A"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Creator retrospectives",
      "Audience analytics stories",
      "Source-video comparisons"
    ],
    "demoTitle": "Four Years in Gold",
    "duration": 24,
    "tech": [
      "Canvas vector portrait and hand-lettered headlines",
      "Time-synced subscriber curves",
      "Three.js ACES filmic lighting and soft shadows",
      "Eight interlocking brushed-gold solids with emissive fracture faces"
    ],
    "benchmark": "SunnyV2 (4.4M)"
  },
  {
    "id": "aviation-blackbox-radar",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 45,
    "title": "Flight Radar & Black-Box Timeline",
    "tagline": "Radar loses Flight 721. The recorders capture another 36 seconds.",
    "palette": [
      "#15376E",
      "#91C0EA",
      "#FF3436",
      "#FFFCF2",
      "#061823"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Flight data reconstruction",
      "ATC track visualizations",
      "Recorder chronology"
    ],
    "demoTitle": "After the last return",
    "duration": 24,
    "tech": [
      "Four-engine jet with lofted airfoils and shadowed nacelles",
      "Banked horizon and procedural cloud deck",
      "ATC sweep with a frozen last fix",
      "Synchronized FDR profiles and simulated CVR waveform"
    ],
    "benchmark": "Mini Air Crash Investigation (238K)"
  },
  {
    "id": "fern-3d-crime-room",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 46,
    "title": "3D Isometric Crime Scene",
    "tagline": "A steel door swings open. Follow a seven-second walk through the vault, then read the route on the floor plan.",
    "palette": [
      "#0A1420",
      "#90A4AF",
      "#72E6FF",
      "#FFAA42",
      "#FF3752"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Spatial investigations",
      "Witness timelines",
      "Architectural cutaways"
    ],
    "demoTitle": "Seven Seconds in Room B (Director's Cut)",
    "duration": 24,
    "tech": [
      "Three.js Physical World · noir-maquette",
      "ACES filmic tone mapping and PCF soft shadows",
      "Instanced architecture and articulated vault hardware",
      "Procedural light shafts and seeded airborne dust"
    ],
    "benchmark": "fern (5.77M)"
  },
  {
    "id": "ponzi-pyramid-collapse",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 47,
    "title": "3D Ponzi Liquidity Collapse",
    "tagline": "Trace a $100 deposit up a glass pyramid and watch the base split when the money stops.",
    "palette": [
      "#BC2026",
      "#FFFFFF",
      "#090909",
      "#ED554C",
      "#28A6D9"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Ponzi cash-flow explainers",
      "Liquidity stress illustrations",
      "Fraud investigations"
    ],
    "demoTitle": "Who Paid the First Investor?",
    "duration": 24,
    "tech": [
      "Four faceted glass courses with gold rims",
      "Procedural banknotes and illustrated investors",
      "Perspective camera with native portrait blocking",
      "Fractured foundation and time-based ballistic landings"
    ],
    "benchmark": "Explains 101 (354K)"
  },
  {
    "id": "dayone-docu-essay",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 48,
    "title": "Monochrome Ink & Crimson Essay",
    "tagline": "A shadow offers one more minute. A bedside clock keeps the receipt.",
    "palette": [
      "#0C0C0C",
      "#040404",
      "#2B2C3E",
      "#646470",
      "#DFDECD"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Personal essays about attention and sleep",
      "Visual investigations of hidden costs",
      "Short psychological parables"
    ],
    "demoTitle": "The Night Is Yours",
    "duration": 24,
    "tech": [
      "Canvas ink silhouettes and articulated character poses",
      "Three.js Bézier paths for charge transfer and marker strokes",
      "Hand-lettered captions and seven-segment clock",
      "Seeded grain, localized light and dual-aspect camera blocking"
    ],
    "benchmark": "Day One Films (200K)"
  },
  {
    "id": "aviation-design-chronicle",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 49,
    "title": "Cinematic 3D Aviation Cutaway",
    "tagline": "Orbit a polar airliner, peel back its silver skin and trace the route that shaped its wings.",
    "palette": [
      "#141426",
      "#144555",
      "#77CEC7",
      "#F6FBF3",
      "#FFC662"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Airliner design histories",
      "Engineering cutaways",
      "Polar route documentaries"
    ],
    "demoTitle": "Aurora • Over the North Pole",
    "duration": 24,
    "tech": [
      "Three.js lofted airframe and exposed cabin ribs",
      "Procedural metal skin, ice ridges and layered cloud fields",
      "Orthographic wing comparison and polar route projection",
      "Time-driven perspective camera and Canvas compositing"
    ],
    "benchmark": "Mustard (2.4M)"
  },
  {
    "id": "kento-bento-blueprint",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 50,
    "title": "Paper-Cut Heist Blueprint",
    "tagline": "A broken cord, three suspects and two photographs trace a missing theatre mask.",
    "palette": [
      "#18171F",
      "#EEB474",
      "#38452B",
      "#476C96",
      "#4E2B4B"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Heist reconstructions",
      "Witness accounts",
      "Locked-room mysteries"
    ],
    "demoTitle": "The Missing Fox",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Articulated ink portraits",
      "Architectural cutaway",
      "Seeded paper grain"
    ],
    "benchmark": "Kento Bento (1.3M)"
  },
  {
    "id": "lemmino-noir-dossier",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 51,
    "title": "Dark Minimalist Mystery Dossier",
    "tagline": "An ink portrait leads to a single red landing and two witnesses, seventy-five minutes apart.",
    "palette": [
      "#101010",
      "#EAE9E5",
      "#C9CDD0",
      "#D83D43",
      "#98B7BA"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Historical investigations",
      "Witness accounts",
      "Architectural reconstructions"
    ],
    "demoTitle": "The Landing at George Yard",
    "duration": 24,
    "tech": [
      "Three.js perspective survey",
      "Instanced plaster architecture",
      "ACES filmic lighting and soft shadows",
      "Canvas engraving and movable type"
    ],
    "benchmark": "LEMMiNO (5.8M)"
  },
  {
    "id": "epichistory-3d-campaign",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 52,
    "title": "Atmospheric 3D Historical Campaign",
    "tagline": "A commander signals through a break in the storm. A painted chart follows his fleet through the narrows.",
    "palette": [
      "#DCECF4",
      "#535660",
      "#420F45",
      "#661D26",
      "#D7AB64"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Ancient campaigns",
      "Naval history",
      "Command portraits"
    ],
    "demoTitle": "The Narrow Sea",
    "duration": 24,
    "tech": [
      "Three.js perspective projection",
      "Seeded cloud and bathymetric painting",
      "Articulated cel animation",
      "Canvas 2D"
    ],
    "benchmark": "Epic History"
  },
  {
    "id": "macmave-3d-mystery",
    "station": "04-documentary",
    "stationTitle": "Investigations, Scams & True Crime",
    "order": 53,
    "title": "Noir 3D Night Mystery Scene",
    "tagline": "A search helicopter banks over a mountain lake. A second light holds still above the water.",
    "palette": [
      "#021627",
      "#1F3A53",
      "#3C5E7D",
      "#82A1B9",
      "#062024"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Night searches",
      "Eyewitness reconstructions",
      "Unexplained encounters"
    ],
    "demoTitle": "The Second Light",
    "duration": 24,
    "tech": [
      "Three.js",
      "Procedural terrain and aircraft",
      "Depth-aware volumetric searchlight",
      "Rippling lake reflections"
    ],
    "benchmark": "Mac Mave Studios (173K)"
  },
  {
    "id": "3d-globe-network",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 54,
    "title": "3D Subsea & Orbital Network",
    "tagline": "Trace a signal across the Atlantic, inside an armored fiber cable and through low Earth orbit.",
    "palette": [
      "#142235",
      "#344A61",
      "#ECF2F6",
      "#1761AB",
      "#65CEDD"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Global cloud & CDN infrastructure films",
      "Telecom, subsea cable & satellite explainers",
      "Geopolitical & cross-border payment stories"
    ],
    "demoTitle": "How a Message Crosses the Atlantic",
    "duration": 24,
    "tech": [
      "Three.js",
      "Natural Earth coastlines",
      "GLSL ocean and atmospheric scattering",
      "Helical cable cutaway"
    ],
    "benchmark": "neo (3.05M)"
  },
  {
    "id": "geopolitics-chokepoint",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 55,
    "title": "3D Geopolitical Map & Globe",
    "tagline": "Dive from a paper globe to tanker level, measure a strait and follow the oil east.",
    "palette": [
      "#0B2531",
      "#DBC39A",
      "#F4EBD4",
      "#FFDA36",
      "#71E9ED"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Geopolitical documentaries about maritime trade",
      "Oil and LNG supply chains",
      "Geography explainers about straits, canals and ports"
    ],
    "demoTitle": "21 Miles Wide: The Chokepoint That Moves 20% of World Oil",
    "duration": 24,
    "tech": [
      "Three.js spherical relief mesh",
      "Natural Earth vector cartography",
      "Procedural bathymetric bands and adaptive graticule",
      "Instanced tankers and animated GLSL lane ribbons"
    ],
    "benchmark": "Johnny Harris (6.4M)"
  },
  {
    "id": "wealth-compounding",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 56,
    "title": "Editorial Finance & Compounding",
    "tagline": "A torn banknote opens onto a working brass vault. Follow one deposit from a split paycheck to four decades of growth.",
    "palette": [
      "#395E3D",
      "#051B14",
      "#FFFDF7",
      "#F6C15A",
      "#86BBA0"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Personal finance & wealth-building explainers",
      "Dividend reinvestment, FIRE & asset allocation",
      "Fintech, private wealth & family office storytelling"
    ],
    "demoTitle": "How to Actually Build Wealth",
    "duration": 24,
    "tech": [
      "Torn paper masks and engraved banknote detail",
      "Hand-drawn condensed vector lettering",
      "Proportional Sankey ribbons",
      "Three.js brass flywheel and milled coin stacks"
    ],
    "benchmark": "How Money Works (1.77M)"
  },
  {
    "id": "macro-cycle-clock",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 57,
    "title": "Macroeconomic Gear Train",
    "tagline": "A brass gear train shows how a rate change travels through credit, spending, inflation and asset prices.",
    "palette": [
      "#030921",
      "#FBF8EE",
      "#D7BD83",
      "#9D6230",
      "#B35132"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Macroeconomic cycle & central bank explainers",
      "Interest rate, inflation & liquidity breakdowns",
      "Asset allocation & market regime deep dives"
    ],
    "demoTitle": "How the Credit Cycle Works",
    "duration": 24,
    "tech": [
      "Hand-lettered vector titles",
      "Three.js orthographic camera and extruded brass gears",
      "Analytical tooth phasing",
      "Illustrated enamel dials"
    ],
    "benchmark": "Principles by Ray Dalio (3.21M)"
  },
  {
    "id": "rich-vs-broke-cashflow",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 58,
    "title": "Dual-Path Cashflow Diagram",
    "tagline": "One paycheck splits between car payments and shares that can pay dividends.",
    "palette": [
      "#60275F",
      "#FFD51B",
      "#FFFFFF",
      "#504B92",
      "#EB1764"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Household cashflow",
      "Creator income models",
      "Reinvestment explainers"
    ],
    "demoTitle": "Two routes for one paycheck",
    "duration": 24,
    "tech": [
      "Articulated vector portraits and layered city parallax",
      "Two-weight geometric lettering",
      "Three.js perspective projection with shaded coin relief",
      "Open payment chute and rotating dividend wheel"
    ],
    "benchmark": "Escaping Ordinary (B.C Marx) (1.76M)"
  },
  {
    "id": "inflation-basket-shrink",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 59,
    "title": "Purchasing Power & Shrinkflation",
    "tagline": "Follow $100 through a grocery aisle, weigh a lighter pack and compare cash with a hypothetical CPI hedge.",
    "palette": [
      "#FFCF36",
      "#101116",
      "#FFF6DE",
      "#C42021",
      "#AB732B"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "CPI comparisons",
      "Package downsizing",
      "Real-return explainers"
    ],
    "demoTitle": "The hundred-dollar grocery test",
    "duration": 24,
    "tech": [
      "Torn newsprint headlines",
      "Reeded gold dollar relief",
      "PBR wire basket and groceries",
      "Mechanical weigh-in"
    ],
    "benchmark": "Economics Explained (2.9M)"
  },
  {
    "id": "spotlight-map-flyover",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 60,
    "title": "Dark Topographic Spotlight Map",
    "tagline": "A spotlight follows one gold container from a ship in Honolulu to a barge bound for Hilo.",
    "palette": [
      "#061827",
      "#137384",
      "#55DDD3",
      "#FFC134",
      "#FA4939"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Island logistics",
      "Port transfers",
      "Maritime trade routes"
    ],
    "demoTitle": "Hawaii’s Logistics Problem",
    "duration": 24,
    "tech": [
      "Three.js ACES filmic lighting and PCF soft shadows",
      "Procedural volcanic ridges, surf and a ship-relative wake",
      "Instanced container stacks and animated gantry crane",
      "Spotlit island relief and arc-length shipping lanes"
    ],
    "benchmark": "Wendover Productions (4.92M)"
  },
  {
    "id": "empire-territory-timelapse",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 61,
    "title": "Market Conquest Map Timelapse",
    "tagline": "Follow a fictional parcel carrier from one Portland depot to six rail hubs and 74% of U.S. parcel volume.",
    "palette": [
      "#070707",
      "#FF8A00",
      "#FFFFFF",
      "#FFEA19",
      "#C99865"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Market concentration stories",
      "Regional rollout timelines",
      "Distribution network growth"
    ],
    "demoTitle": "How 1 Depot Could Win 74% of U.S. Parcels",
    "duration": 24,
    "tech": [
      "Procedural shaded relief",
      "Three.js orthographic camera",
      "3D intermodal freight yard",
      "Time-based service territories"
    ],
    "benchmark": "RealLifeLore (7.93M)"
  },
  {
    "id": "battle-map-tactics",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 62,
    "title": "Tactical Battle Maps",
    "tagline": "Rank by rank, an army disappears inside a closing crescent on a sculpted parchment map.",
    "palette": [
      "#E5CB99",
      "#9F192C",
      "#184C98",
      "#F5C765",
      "#FFF4D7"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Ancient history documentaries",
      "Battlefield reconstructions",
      "Animated campaign maps"
    ],
    "demoTitle": "Cannae 216 BC: Anatomy of a Perfect Double Envelopment",
    "duration": 24,
    "tech": [
      "Three.js PhysicalWorld with instanced miniature ranks",
      "Procedural parchment relief, engraved contours and riverbanks",
      "Perspective camera tracking and projected tactical arrows",
      "Deterministic formation choreography and impact rings"
    ],
    "benchmark": "Kings and Generals (3.4M)"
  },
  {
    "id": "billion-dark-cinema",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 63,
    "title": "Dark Minimalist Wealth Essay",
    "tagline": "A gold pawn advances, sand falls and a staircase climbs out of black marble.",
    "palette": [
      "#08090B",
      "#222329",
      "#895024",
      "#E7B665",
      "#FFF3D9"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Short essays on saving and patience",
      "Visual explanations of compound growth",
      "Motivational stories about everyday habits"
    ],
    "demoTitle": "Quiet Discipline: The Silent Wealth Curve",
    "duration": 24,
    "tech": [
      "Three.js turned brass and fluted obsidian",
      "Procedural studio reflections and grazing light",
      "Animated glass and granular sand",
      "Perspective camera shifts and registered serif titles"
    ],
    "benchmark": "Billion Inspire (150K)"
  },
  {
    "id": "metro-line-growth",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 64,
    "title": "Metro Line Growth",
    "tagline": "Follow a waterfront railway across the river and out to the suburbs, one station at a time.",
    "palette": [
      "#ACCCDF",
      "#DEDEDC",
      "#EC1625",
      "#1244C7",
      "#008949"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Metro histories",
      "Rail expansion plans",
      "Urban growth timelines"
    ],
    "demoTitle": "1900 to 2026: How One Rail Grid Rewired a Megacity",
    "duration": 24,
    "tech": [
      "Three.js centripetal route splines",
      "Seeded Canvas 2D street atlas",
      "Arc-length station openings and distance counter",
      "ExplainerStage dual-aspect camera"
    ],
    "benchmark": "Metro Liner (69K)"
  },
  {
    "id": "ops-room-track",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 65,
    "title": "Tactical Radar & Naval Unit Tracks",
    "tagline": "Follow a fleet and an air wing past a moonlit coastline, one GMT fix at a time.",
    "palette": [
      "#071C29",
      "#226065",
      "#81905A",
      "#64DBFF",
      "#FF6552"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Animated maritime history",
      "Fleet and air movement timelines",
      "Island geography and expedition routes"
    ],
    "demoTitle": "Operation Watchtower: Real-Time Task Force Plot",
    "duration": 24,
    "tech": [
      "Procedural coastal hillshade and bathymetric contours",
      "Three.js arc-length Catmull–Rom tracks",
      "Canvas vector formations and foaming wakes",
      "Time-synced GMT dial and range rings"
    ],
    "benchmark": "The Operations Room (1.45M)"
  },
  {
    "id": "military-toe-cards",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 66,
    "title": "Military TO&E Cards",
    "tagline": "Follow one field ambulance from an empty slot on a team card to the platoon inventory.",
    "palette": [
      "#101913",
      "#F8EBC7",
      "#697345",
      "#0B3531",
      "#F6A435"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Unit organization charts",
      "Illustrated equipment inventories",
      "Before and after comparisons"
    ],
    "demoTitle": "Why add a third truck?",
    "duration": 24,
    "tech": [
      "Three.js orthographic card projection",
      "Canvas vector vehicle and crew sprites",
      "Seeded print grain",
      "Animated organization trees"
    ],
    "benchmark": "Battle Order (540K)"
  },
  {
    "id": "siege-fortress-diagram",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 67,
    "title": "Siege Fortress Diagram",
    "tagline": "An engraved map of Candia tilts into relief as twenty-one years pass along the coast of Crete.",
    "palette": [
      "#209FE4",
      "#699342",
      "#F5E3BD",
      "#91232B",
      "#201A1C"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Siege chronologies",
      "Fortified port cities",
      "Architectural cutaways"
    ],
    "demoTitle": "Candia · 21 Years Under Siege",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas ink and relief shading",
      "Seeded map engraving",
      "ExplainerStage"
    ],
    "benchmark": "SandRhoman History (528K)"
  },
  {
    "id": "naval-convoy-chart",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 68,
    "title": "Naval Convoy Chart",
    "tagline": "Follow a convoy from a banked aerial view to the pencil line on a wartime chart.",
    "palette": [
      "#121725",
      "#454F65",
      "#B6B9C2",
      "#F4EDDA",
      "#AB3026"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Naval history documentaries",
      "Merchant shipping and convoy routes",
      "Maritime loss timelines"
    ],
    "demoTitle": "HI-71 in the Luzon Strait",
    "duration": 24,
    "tech": [
      "Three.js airframe projection",
      "Procedural ocean and storm clouds",
      "Engraved route chart",
      "Time-sampled wakes"
    ],
    "benchmark": "House of History (367K)"
  },
  {
    "id": "polity-year-morph",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 69,
    "title": "Year-by-Year Political Atlas",
    "tagline": "Follow a moving frontier one year at a time, from the whole continent down to a single strait.",
    "palette": [
      "#151516",
      "#535355",
      "#61F345",
      "#198DE4",
      "#38D7F5"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Political geography",
      "Historical border changes",
      "Regional diffusion maps"
    ],
    "demoTitle": "The Early Caliphates, 632–721 CE",
    "duration": 24,
    "tech": [
      "Three.js orthographic camera",
      "Canvas 2D coastline clipping",
      "Geographic border interpolation",
      "Synchronized circular detail map"
    ],
    "benchmark": "Ollie Bye (377K)"
  },
  {
    "id": "empire-rank-timeline",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 70,
    "title": "Empire Rank Timeline",
    "tagline": "Follow five empires across the map and watch each take its place by peak land area.",
    "palette": [
      "#393E41",
      "#5CABCB",
      "#EBEBEB",
      "#FF8083",
      "#F5B840"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Historical geography",
      "Territorial comparisons",
      "Rankings over time"
    ],
    "demoTitle": "Largest Empires • Five Peaks from 720 to 1920",
    "duration": 24,
    "tech": [
      "Three.js orthographic camera",
      "Canvas Path2D coastline masks",
      "Peak-area ranking bars",
      "Milestone year scrubber"
    ],
    "benchmark": "Cottereau (291K)"
  },
  {
    "id": "border-microcartography",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 71,
    "title": "Border Microcartography",
    "tagline": "Follow a pin from a shaded world map into the twists of a single border.",
    "palette": [
      "#0D304E",
      "#768445",
      "#DFCB96",
      "#D00D30",
      "#050507"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Enclaves and exclaves",
      "Political geography",
      "Country size comparisons"
    ],
    "demoTitle": "3 Countries Hidden Inside Other Countries",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas vector boundaries and seeded hillshading",
      "Geographic callouts and magnified border traces",
      "Area-normalized silhouette comparison"
    ],
    "benchmark": "WonderWhy (849K)"
  },
  {
    "id": "geo-puzzle-diagram",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 72,
    "title": "Geography Puzzles",
    "tagline": "Spot the difference between two maps, then follow a boat and a grain of silt to the answer.",
    "palette": [
      "#E4CBA9",
      "#4866A4",
      "#548479",
      "#FFDA16",
      "#151419"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Ancient coastlines and lost ports",
      "Landlocked countries and trade routes",
      "Geography quizzes with before-and-after maps"
    ],
    "demoTitle": "How Did an Ancient Port End Up Inland?",
    "duration": 24,
    "tech": [
      "Canvas 2D relief shading",
      "Matched coastline maps",
      "Three.js orthographic cutaway",
      "Animated trade routes"
    ],
    "benchmark": "KhAnubis (312K)"
  },
  {
    "id": "nation-animated-chronicle",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 73,
    "title": "Nation Animated Chronicle",
    "tagline": "The courtiers reach across the table. On the map beneath their hands, a country disappears.",
    "palette": [
      "#A32140",
      "#E6B15B",
      "#36567B",
      "#428575",
      "#EED4A1"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "National histories",
      "Shifting borders",
      "Dynastic rivalries"
    ],
    "demoTitle": "Poland • Three Partitions and a Return",
    "duration": 24,
    "tech": [
      "Three.js perspective projection of a hinged atlas",
      "Canvas cutout characters with articulated poses",
      "Shared-edge territorial morphs",
      "Seeded paper grain and engraved terrain"
    ],
    "benchmark": "Suibhne (686K)"
  },
  {
    "id": "rise-fall-map-essay",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 74,
    "title": "Bold Flat History Character & Map",
    "tagline": "Two envoys agree on a price. A flag comes down and Alaska changes color.",
    "palette": [
      "#F57783",
      "#067447",
      "#F5CD4B",
      "#010026",
      "#3CD96C"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Diplomatic history",
      "Territorial change",
      "Trade and political geography"
    ],
    "demoTitle": "The Alaska Purchase",
    "duration": 24,
    "tech": [
      "Articulated Canvas 2D characters and cutout props",
      "Axonometric harbor and Three.js sailing curve",
      "Projected Natural Earth coastlines and a clipped territory wipe",
      "Hard cuts and aspect-specific camera blocking"
    ],
    "benchmark": "History Scope (573K)"
  },
  {
    "id": "ancient-civ-mapboard",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 75,
    "title": "Ancient Civilization Mapboard",
    "tagline": "Ink portraits give way to a parchment atlas of sea crossings, coastal cities and painted pottery.",
    "palette": [
      "#FCF8EE",
      "#211711",
      "#E61710",
      "#E4BD78",
      "#87B9BB"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Ancient history explainers",
      "Migration and settlement maps",
      "Archaeological finds in context"
    ],
    "demoTitle": "Who Were the Philistines?",
    "duration": 24,
    "tech": [
      "Canvas 2D ink portraits",
      "Three.js Bézier routes",
      "Seeded parchment grain",
      "Two-scale coastal cartography"
    ],
    "benchmark": "Epimetheus (718K)"
  },
  {
    "id": "token-senate-diagram",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 76,
    "title": "Senate Token Diagram",
    "tagline": "Follow a single square across the senate floor and watch a tied vote release three ships.",
    "palette": [
      "#94B2CD",
      "#DAC169",
      "#201D19",
      "#EDE4CF",
      "#366BA5"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Parliamentary votes",
      "Faction realignments",
      "Trade and political history"
    ],
    "demoTitle": "The Grain Vote",
    "duration": 24,
    "tech": [
      "Three.js orthographic camera",
      "Canvas 2D engraving",
      "Procedural harbor plan",
      "Position-based vote tally"
    ],
    "benchmark": "Historia Civilis (1.09M)"
  },
  {
    "id": "flotilla-track-diagram",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 77,
    "title": "Flotilla Track Diagram",
    "tagline": "Follow two white tracks across a midnight sea and watch the order of events reverse.",
    "palette": [
      "#041524",
      "#FFD21B",
      "#33CFFA",
      "#FAFBEE",
      "#F76410"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Naval history",
      "Parallel event timelines",
      "Fleet movements"
    ],
    "demoTitle": "Two Carriers Sunk in a Day",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas 2D procedural sea, flags and relief silhouettes",
      "Time-coded track animation and loss counter"
    ],
    "benchmark": "Historigraph (530K)"
  },
  {
    "id": "finance-diorama-3d",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 78,
    "title": "Stylized Finance History Diorama",
    "tagline": "Follow a bank receipt from a moonlit deal to a boardroom reckoning in Bombay.",
    "palette": [
      "#19191F",
      "#1C2335",
      "#614136",
      "#AB7954",
      "#F9F2D9"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Stock market history",
      "Banking investigations",
      "Financial biographies"
    ],
    "demoTitle": "Bombay, 1992 · The Bank Receipt",
    "duration": 24,
    "tech": [
      "Multiplane cel animation",
      "Three.js perspective projection",
      "Engraved securities",
      "Practical lighting"
    ],
    "benchmark": "DOK.io (10K)"
  },
  {
    "id": "polymatter-vector-econ",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 79,
    "title": "Pastel Vector Economics",
    "tagline": "Follow one bag of tortilla chips from a store roof to a doorstep and isolate the online markup.",
    "palette": [
      "#191F18",
      "#F0F7EF",
      "#13359D",
      "#F9F4E8",
      "#D56242"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Retail pricing",
      "Last-mile logistics",
      "Geographic comparisons"
    ],
    "demoTitle": "One bag, two prices",
    "duration": 24,
    "tech": [
      "Seeded aerial cartography",
      "Foil product cutouts",
      "Tracked route",
      "Wheel-to-coin match cut"
    ],
    "benchmark": "PolyMatter (1.9M)"
  },
  {
    "id": "realdata-3d-columns",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 80,
    "title": "3D Monument Scale Comparison",
    "tagline": "Travel along a waterfront line of statues, then read their heights on flag-topped towers above the clouds.",
    "palette": [
      "#DDF9FA",
      "#899FB2",
      "#384F77",
      "#10151D",
      "#FFFFFF"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Monument heights",
      "International rankings",
      "Comparisons of scale"
    ],
    "demoTitle": "World’s Tallest Statues",
    "duration": 24,
    "tech": [
      "Three.js",
      "Procedural sculpture",
      "Perspective tracking shots",
      "Projected metric placards"
    ],
    "benchmark": "Real Data Comparison (529K)"
  },
  {
    "id": "bazbattles-war-parchment",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 81,
    "title": "Parchment Heraldry Battle Map",
    "tagline": "Ivory portraits and gilded standards track two armies across a crimson relief map.",
    "palette": [
      "#681B20",
      "#44151B",
      "#485D5B",
      "#181509",
      "#375328"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Campaign histories",
      "Frontier maps",
      "Battle reconstructions"
    ],
    "demoTitle": "The Battle of the Drava",
    "duration": 24,
    "tech": [
      "Canvas 2D hillshading",
      "Three.js spline paths",
      "Seeded engraving and parchment grain"
    ],
    "benchmark": "BazBattles (724K)"
  },
  {
    "id": "eastory-frontline-map",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 82,
    "title": "Animated Frontline War Map",
    "tagline": "Follow a changing front day by day, from a continental atlas to individual counters on a relief map.",
    "palette": [
      "#736E5B",
      "#B56548",
      "#E9EDED",
      "#557093",
      "#D3675E"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Historical campaign maps",
      "Territorial change over time",
      "Day-by-day documentary sequences"
    ],
    "demoTitle": "The Eastern Front, 22 June – 13 July 1944",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Natural Earth vectors",
      "Keyframed front contours",
      "Three.js orthographic projection"
    ],
    "benchmark": "Eastory"
  },
  {
    "id": "geohistory-map-chronicle",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 83,
    "title": "Flat Atlas & Border Timelapse",
    "tagline": "Follow the line between two German states until it disappears from the map.",
    "palette": [
      "#1585AB",
      "#F2F2F2",
      "#F55464",
      "#8EA2F9",
      "#F690F6"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Border changes",
      "Diplomatic history",
      "Political geography"
    ],
    "demoTitle": "German Reunification, 1989–1990",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Natural Earth vector paths",
      "Projected city anchors",
      "Animated border and territory masks"
    ],
    "benchmark": "Geo History (1.04M)"
  },
  {
    "id": "oversimplified-history-stage",
    "station": "05-finance-maps",
    "stationTitle": "Business, Money & Global Maps",
    "order": 84,
    "title": "Comic Character & Map History",
    "tagline": "Two armies cross Europe for one carrot. A horse settles the dispute.",
    "palette": [
      "#FAF0E7",
      "#393536",
      "#538B34",
      "#5DAA2A",
      "#646043"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "History spoofs",
      "Animated campaign maps",
      "Rivalry explainers"
    ],
    "demoTitle": "The War of the Last Carrot",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Articulated cutouts",
      "Curved front arrows",
      "Reaction zooms"
    ],
    "benchmark": "OverSimplified (9.71M)"
  },
  {
    "id": "blackhole-glsl",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 85,
    "title": "Relativistic Black Hole",
    "tagline": "Fall feet first toward a black hole and follow the light from the far side of its disk.",
    "palette": [
      "#090519",
      "#56245E",
      "#FF5321",
      "#FFBF52",
      "#3865FC"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Astrophysics & hard-science explainers",
      "Deep-tech & compute engine reveals",
      "Cosmology documentary cold opens"
    ],
    "demoTitle": "What would you see falling toward a black hole?",
    "duration": 24,
    "tech": [
      "Three.js",
      "GLSL Schwarzschild ray tracing",
      "Doppler beaming",
      "Articulated EVA suit"
    ],
    "benchmark": "ScienceClic English (959K)"
  },
  {
    "id": "exploded-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 86,
    "title": "3D Compute Node Cutaway",
    "tagline": "Follow coolant through copper fins, then lift the cooler to trace data from stacked memory to silicon.",
    "palette": [
      "#101C29",
      "#C7D4DE",
      "#E58649",
      "#42D7FF",
      "#63F5BD"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "AI accelerators and advanced packaging",
      "Liquid cooling and thermal design",
      "Mechanical assemblies and industrial cutaways"
    ],
    "demoTitle": "Inside an AI Superchip & Liquid-Cooled Compute Node",
    "duration": 24,
    "tech": [
      "Three.js PBR + planar reflection",
      "Animated section planes",
      "Instanced fins, rotors and microvias",
      "Spline flow shaders"
    ],
    "benchmark": "Animagraffs (2.4M)"
  },
  {
    "id": "kurzgesagt-cosmos",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 87,
    "title": "Flat Vector Science Cosmos",
    "tagline": "A seaside expedition follows a beam of white light through a crystal and into a sky full of color.",
    "palette": [
      "#78EBF9",
      "#56FFE8",
      "#153E32",
      "#3D1662",
      "#FF5770"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Light and color experiments",
      "Character-led science stories",
      "Space and planetary exploration"
    ],
    "demoTitle": "A Rainbow in a Crystal",
    "duration": 24,
    "tech": [
      "Canvas 2D vector animation",
      "Three.js vector math",
      "Articulated character rigs",
      "Procedural marbling"
    ],
    "benchmark": "Kurzgesagt – In a Nutshell (25.9M)"
  },
  {
    "id": "bio-cellular-micro",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 88,
    "title": "Clinical Anatomy & Cellular Cutaways",
    "tagline": "Travel from a glistening organ surface to the cells and ducts beneath it.",
    "palette": [
      "#CDE7FA",
      "#9F4225",
      "#F2ACA3",
      "#EBC184",
      "#922E48"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Clinical anatomy",
      "Cell physiology",
      "Patient education"
    ],
    "demoTitle": "Inside the Pancreas",
    "duration": 24,
    "tech": [
      "Three.js",
      "Procedural tissue surfaces",
      "Acinar cross section",
      "Projected anatomical labels"
    ],
    "benchmark": "Nucleus Medical Media (6.91M)"
  },
  {
    "id": "wealth-scale-skyscraper",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 89,
    "title": "3D City-Scale Size Comparison",
    "tagline": "Stand beside a million-dollar cube, then watch a thousand of them rise above the city.",
    "palette": [
      "#040710",
      "#1467D3",
      "#FFEA19",
      "#FF2010",
      "#FAFCFF"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Million-to-billion comparisons",
      "Orders of magnitude",
      "Volume and floor counts"
    ],
    "demoTitle": "How Many Million-Dollar Cubes Make a Billion?",
    "duration": 24,
    "tech": [
      "Three.js instanced beveled cubes",
      "Procedural Earth and atmospheric scattering",
      "Perspective camera cuts and projected rulers",
      "ACES filmic lighting and directional shadows"
    ],
    "benchmark": "MetaBallStudios (1.98M)"
  },
  {
    "id": "dopamine-brain-spike",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 90,
    "title": "Neural Pathway Medical Diagram",
    "tagline": "Follow dopamine across a synapse, then compare a sharp spike with a gradual rise.",
    "palette": [
      "#000000",
      "#081478",
      "#244BFF",
      "#FFF576",
      "#48C474"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Reward-system explainers",
      "Habit psychology essays",
      "Qualitative signal comparisons"
    ],
    "demoTitle": "Dopamine Reward Pathway",
    "duration": 24,
    "tech": [
      "Three.js perspective projection",
      "Translucent synaptic cutaway",
      "Depth-sorted vesicles and membrane proteins",
      "Animated response curves"
    ],
    "benchmark": "Alila Medical Media (1.6M)"
  },
  {
    "id": "clean-vector-explainer",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 91,
    "title": "Clean Vector Explainer",
    "tagline": "A tiny runner pushes a giant switch. Each morning, a colored signal traces the habit taking shape.",
    "palette": [
      "#B9E6F7",
      "#162A45",
      "#FF7848",
      "#3677F6",
      "#16B994"
    ],
    "bgm": "bento_warm",
    "bestFor": [
      "Habit formation and behavioral science",
      "Feedback loops and control systems",
      "Visual lessons about daily routines"
    ],
    "demoTitle": "How Compound Decisions Wire a Habit Loop",
    "duration": 24,
    "tech": [
      "Canvas 2D vector cutouts",
      "Two-link inverse kinematics",
      "Three.js Bézier paths",
      "Analytical springs"
    ],
    "benchmark": "Simply Animated Visuals (120K)"
  },
  {
    "id": "motorsport-crash-replay",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 92,
    "title": "Motorsport Crash Replay",
    "tagline": "Follow the draft into a banked chicane and freeze the instant two wheels touch.",
    "palette": [
      "#E71024",
      "#1353C7",
      "#FFC328",
      "#58595D",
      "#0B1018"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Race incident analysis",
      "Slipstream explainers",
      "Slow-motion sports replays"
    ],
    "demoTitle": "Turn 4 Apex: 4.8G Slipstream Replay",
    "duration": 24,
    "tech": [
      "Three.js swept bodywork, banked road mesh and procedural track textures",
      "Time-sampled Catmull–Rom racing lines and trailing vortex ribbons",
      "Wheel-relative impact vectors and projected dual-aspect replay cameras",
      "ExplainerStage telemetry, seeded sparks, skid marks and gravel spray"
    ],
    "benchmark": "3DCrash (33K)"
  },
  {
    "id": "heritage-architecture-walk",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 93,
    "title": "Heritage Architecture Walk",
    "tagline": "Descend from tiled rooftops to a Roman forum, walk beneath its marble arches and watch the roof rise one truss at a time.",
    "palette": [
      "#F0E3CB",
      "#CBB494",
      "#AA5032",
      "#762F2B",
      "#C99C51"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Virtual heritage tours",
      "Architectural reconstruction",
      "Structural history explainers"
    ],
    "demoTitle": "Forum & Colonnade: Rebuilding Stone by Stone",
    "duration": 24,
    "tech": [
      "Three.js instanced masonry and fluted shafts",
      "Procedural marble, timber and terracotta",
      "Perspective dimension lines",
      "Sequenced roof cutaway"
    ],
    "benchmark": "History in 3D (110K)"
  },
  {
    "id": "amerra-medical-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 94,
    "title": "Clinical 3D Tissue Cutaway",
    "tagline": "Follow a fine mist through a translucent nasal passage to the surface of the lining.",
    "palette": [
      "#E4FFF6",
      "#81C8B8",
      "#204C3D",
      "#FDD0C5",
      "#FBD4DA"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Airway anatomy",
      "Pharmaceutical device animation",
      "Microscopic tissue sections"
    ],
    "demoTitle": "Inside the Nose • A Droplet’s Journey",
    "duration": 24,
    "tech": [
      "Three.js",
      "Parametric anatomy",
      "Fresnel cutaway",
      "Instanced cells"
    ],
    "benchmark": "Amerra Medical (389K)"
  },
  {
    "id": "ancient-athens-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 95,
    "title": "3D Classical Temple Reconstruction",
    "tagline": "Fly over a marble roof, look up into a painted pediment and cross the shaded hall toward daylight.",
    "palette": [
      "#EEF2F5",
      "#C4DBF2",
      "#9094C0",
      "#9D8F75",
      "#312429"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Classical architecture",
      "Archaeological site tours",
      "Ancient city reconstructions"
    ],
    "demoTitle": "From the Parthenon to the Gates of Athens",
    "duration": 24,
    "tech": [
      "Three.js",
      "Instanced fluted columns",
      "Procedural stone and terrain",
      "Perspective camera paths"
    ],
    "benchmark": "Ancient Athens 3D (28K)"
  },
  {
    "id": "astrum-space-odyssey",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 96,
    "title": "Deep Space Planetary Flyby",
    "tagline": "Follow Voyager 1 past the cloud belts of Jupiter and the rings of Saturn into interstellar space.",
    "palette": [
      "#04060A",
      "#141C35",
      "#404A57",
      "#828377",
      "#D5EEFD"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Planetary flybys",
      "Spacecraft anatomy",
      "Deep-space documentaries"
    ],
    "demoTitle": "Voyager 1 · Into Interstellar Space",
    "duration": 24,
    "tech": [
      "Three.js",
      "GLSL",
      "Procedural atmospheres",
      "Perspective camera"
    ],
    "benchmark": "Astrum"
  },
  {
    "id": "cellular-bio-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 97,
    "title": "Bioluminescent Microscopic 3D Biology",
    "tagline": "Travel from a capillary bed through a translucent cell to the rotating machinery of a mitochondrial membrane.",
    "palette": [
      "#4F0A1E",
      "#E7C1C3",
      "#032B34",
      "#176864",
      "#95C9C2"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Cell biology",
      "Molecular mechanisms of action",
      "Biomedical animation"
    ],
    "demoTitle": "Inside a Cell • The ATP Motor",
    "duration": 24,
    "tech": [
      "Three.js",
      "Refractive membranes",
      "Instanced phospholipids",
      "Depth of field"
    ],
    "benchmark": "Cortical Studios (119K)"
  },
  {
    "id": "crash-physics-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 98,
    "title": "3D Vehicle Trajectory & Impact Physics",
    "tagline": "Follow a yellow coupe into a tunnel and replay the instant a glancing blow turns its nose.",
    "palette": [
      "#D8E233",
      "#A8D3EA",
      "#C4BDB7",
      "#24272B",
      "#5A181F"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Vehicle dynamics",
      "Collision replays",
      "Chase choreography"
    ],
    "demoTitle": "Glancing Blow",
    "duration": 24,
    "tech": [
      "Three.js lofted car bodies",
      "Time-parametric collision replay",
      "World-space trajectory ribbons and contact normal"
    ],
    "benchmark": "Need1228 (20K)"
  },
  {
    "id": "evolution-agent-blobs",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 99,
    "title": "Evolutionary Blob Agents",
    "tagline": "Watch two blobs fight over lunch, then follow the cost of that fight across fifty generations.",
    "palette": [
      "#1B1C1E",
      "#F6F3EB",
      "#F4EC66",
      "#4799BF",
      "#EF705B"
    ],
    "bgm": "bento_warm",
    "bestFor": [
      "Evolutionary game theory",
      "Agent-based simulations",
      "Emergent cooperation"
    ],
    "demoTitle": "Day 1 to Generation 50: How Cooperation Emerges",
    "duration": 24,
    "tech": [
      "Three.js instanced lathed characters",
      "Seeded hawk–dove selection model",
      "Pairwise contact resolution and food trajectories",
      "Shape-preserving cubic population curves"
    ],
    "benchmark": "Primer (1.94M)"
  },
  {
    "id": "hoog-3d-monolith",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 100,
    "title": "Stylized 3D Civil Engineering",
    "tagline": "A cargo ship approaches a low bridge. Four counterweights sink as the road rises above the mast.",
    "palette": [
      "#DEDBCD",
      "#944347",
      "#C98A37",
      "#12181E",
      "#1F2520"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Civil engineering",
      "Moving architecture",
      "Port infrastructure"
    ],
    "demoTitle": "The Road That Rises",
    "duration": 24,
    "tech": [
      "Three.js",
      "ACES filmic lighting",
      "Planar reflections",
      "Projected callouts"
    ],
    "benchmark": "Hoog (1.1M)"
  },
  {
    "id": "lesics-engineering-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 101,
    "title": "3D Electromechanical Cutaway",
    "tagline": "Slide a motor apart and follow the current from copper windings to a spinning fan.",
    "palette": [
      "#F2F2F2",
      "#9E9E9E",
      "#29292C",
      "#BFC1C3",
      "#CB733B"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Electric machines and drives",
      "Electromagnetism",
      "Mechanical cutaways"
    ],
    "demoTitle": "How does a brushless motor turn a fan?",
    "duration": 24,
    "tech": [
      "Three.js",
      "Lathed steel and wound copper",
      "Six-step commutation",
      "Projected annotations"
    ],
    "benchmark": "Lesics (6.5M)"
  },
  {
    "id": "science-scale-journeys",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 102,
    "title": "3D Aerospace & Cosmic Scale",
    "tagline": "Follow a silver research aircraft above the clouds, then pull back from a solar loop to the observable universe.",
    "palette": [
      "#CFD4C4",
      "#525E69",
      "#F9F6E8",
      "#B1110C",
      "#E87F36"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Aviation documentaries",
      "Solar physics",
      "Astronomical scale comparisons"
    ],
    "demoTitle": "Beyond the Cloud Tops",
    "duration": 24,
    "tech": [
      "Three.js perspective geometry and software depth buffer",
      "Procedural cloud relief and reflective metal",
      "Solar filaments and layered stellar shells"
    ],
    "benchmark": "Science Time"
  },
  {
    "id": "pharma-moa-whiteboard",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 103,
    "title": "Pharmacology MOA Whiteboard",
    "tagline": "Follow the marker from a stomach cutaway to the receptor where famotidine acts.",
    "palette": [
      "#FFFFFF",
      "#131315",
      "#39B7F6",
      "#F3B4A7",
      "#247E55"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Drug mechanisms",
      "Receptor pharmacology",
      "Physiology revision"
    ],
    "demoTitle": "How does famotidine work?",
    "duration": 24,
    "tech": [
      "Canvas organ cutaway",
      "Marker-traced pathways",
      "Receptor occupancy animation",
      "Three.js molecular projection"
    ],
    "benchmark": "Speed Pharmacology (933K)"
  },
  {
    "id": "machine-cutaway-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 104,
    "title": "3D Engineering Cutaway",
    "tagline": "Follow a moving part from the whole machine into a working cross section and back.",
    "palette": [
      "#090A0C",
      "#F4B633",
      "#C6CDD2",
      "#40C363",
      "#169BFF"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Construction equipment",
      "Hydraulic systems",
      "Exploded assembly walkthroughs"
    ],
    "demoTitle": "Inside a Bulldozer: How the Blade Lifts",
    "duration": 24,
    "tech": [
      "Three.js hard-surface modeling",
      "Split cylinder meshes",
      "Pivot-driven hydraulic linkage",
      "Projected Canvas labels"
    ],
    "benchmark": "Jared Owen (4.45M)"
  },
  {
    "id": "engineering-force-diagram",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 105,
    "title": "Engineering Force Diagram",
    "tagline": "Follow a streamline through a narrowing pipe as section cuts, pressure forces and equations explain the flow.",
    "palette": [
      "#073782",
      "#080F28",
      "#900037",
      "#49DEFF",
      "#FFD458"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Fluid mechanics and hydraulics",
      "Free-body diagrams and force balances",
      "Worked engineering examples"
    ],
    "demoTitle": "Understanding Bernoulli’s Equation",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas 2D",
      "Variable-area flow",
      "Pressure vectors"
    ],
    "benchmark": "The Efficient Engineer (1.52M)"
  },
  {
    "id": "civic-infra-exploded",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 106,
    "title": "Civic Infrastructure Exploded",
    "tagline": "Lift a city street, peel back a submarine cable and follow a flash of light across the Atlantic.",
    "palette": [
      "#041626",
      "#126479",
      "#73DDE8",
      "#FF9845",
      "#FFE0A1"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Submarine fiber and urban broadband",
      "District heating and water mains",
      "Power distribution and underground utilities"
    ],
    "demoTitle": "How the Internet Crosses an Ocean",
    "duration": 24,
    "tech": [
      "Three.js orthographic diorama",
      "Axial cable teardown",
      "Procedural relief globe",
      "Arc-length signal tracking"
    ],
    "benchmark": "Exploded Works (34K)"
  },
  {
    "id": "structural-load-sketch",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 107,
    "title": "Structural Load Sketches",
    "tagline": "Trace a load through a concrete section with force arrows, bending diagrams and a rotating cutaway.",
    "palette": [
      "#0B4067",
      "#1C618D",
      "#A6592E",
      "#D3D6D8",
      "#FF493C"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Civil engineering lectures",
      "Structural mechanics exam review",
      "Foundation and retaining wall cutaways"
    ],
    "demoTitle": "What Keeps a Retaining Wall Upright?",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas 2D section drafting",
      "Seeded soil and aggregate",
      "Shear and moment diagrams"
    ],
    "benchmark": "Structures Explained (46K)"
  },
  {
    "id": "industrial-flow-cutaway",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 108,
    "title": "Industrial Flow Cutaway",
    "tagline": "Follow a stream through a cutaway plant, from the feed pipe to a glass of separated product.",
    "palette": [
      "#030608",
      "#94DFE9",
      "#D7DFE6",
      "#FF941B",
      "#FFF126"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Refinery and chemical plant walkthroughs",
      "Industrial process training",
      "Fluid systems and separation equipment"
    ],
    "demoTitle": "How a Refinery Tower Separates Crude Oil",
    "duration": 24,
    "tech": [
      "Three.js sectional CAD",
      "Procedural studio reflections",
      "Instanced vapor and liquid flow",
      "Animated liquid surfaces"
    ],
    "benchmark": "JAES Company (263K)"
  },
  {
    "id": "nautical-diagram-cutaway",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 109,
    "title": "Nautical Engineering Cutaways",
    "tagline": "Follow a trimaran from overhead to the waterline and see how a small float can right a leaning ship.",
    "palette": [
      "#04224A",
      "#007ACE",
      "#67E5FF",
      "#F6FBFF",
      "#FF9827"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Ship design and naval architecture",
      "Buoyancy and stability lessons",
      "Marine engineering comparisons"
    ],
    "demoTitle": "Why Three Hulls?",
    "duration": 24,
    "tech": [
      "Three.js orthographic projection",
      "Canvas 2D hull lofts",
      "Animated section planes",
      "Buoyancy vectors"
    ],
    "benchmark": "Casual Navigation (634K)"
  },
  {
    "id": "anatomy-orbit-tutorial",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 110,
    "title": "3D Anatomy Orbit Tutorial",
    "tagline": "Orbit a dissected shoulder and follow each golden muscle from the shoulder blade to the upper arm.",
    "palette": [
      "#343C46",
      "#B6C3D8",
      "#F2E4CB",
      "#AC3929",
      "#FFDA43"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Musculoskeletal anatomy",
      "Muscle attachment tutorials",
      "Layer-by-layer anatomical dissections"
    ],
    "demoTitle": "Rotator Cuff | Four Muscles of the Shoulder",
    "duration": 24,
    "tech": [
      "Three.js orthographic orbit",
      "Spline-lofted anatomy",
      "Fibre bump mapping",
      "Translucent fascia"
    ],
    "benchmark": "AnatomyZone (1.4M)"
  },
  {
    "id": "organ-physiology-anim",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 111,
    "title": "Clean Clinical Anatomy & Bloodflow",
    "tagline": "Follow a red cell through a vessel, examine separated blood and watch a valve close in a leg vein.",
    "palette": [
      "#FFFFFF",
      "#0D0306",
      "#AA060D",
      "#D9B078",
      "#101010"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Blood composition",
      "Anatomical landmarks",
      "Venous flow"
    ],
    "demoTitle": "Blood and the Return to the Heart",
    "duration": 24,
    "tech": [
      "Three.js biconcave cell meshes",
      "Procedural vessel cross-sections",
      "Layered glass and fluid surfaces",
      "Anatomical spline lofts"
    ],
    "benchmark": "AniMedical Animations (77K)"
  },
  {
    "id": "clinical-procedure-3d",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 112,
    "title": "Clinical Procedures & Childbirth in 3D",
    "tagline": "Follow a birth from the first incision to the last stitch with close surgical views and a four-stage timeline.",
    "palette": [
      "#072A34",
      "#12666B",
      "#ECA378",
      "#D87561",
      "#FFF6E9"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Childbirth education",
      "Patient guides to surgery",
      "Anatomy and clinical procedures"
    ],
    "demoTitle": "How a Cesarean Birth Works",
    "duration": 24,
    "tech": [
      "Three.js",
      "Parametric anatomy",
      "Deformable tissue layers",
      "Canvas stage timeline"
    ],
    "benchmark": "RMH Animations (110K)"
  },
  {
    "id": "cosmos-ambient-odyssey",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 113,
    "title": "Ambient Cosmos Odyssey",
    "tagline": "Drift through a spiral galaxy, follow filaments around a void and pull back to the horizon of visible space.",
    "palette": [
      "#02040C",
      "#235796",
      "#91DFFF",
      "#856ACD",
      "#FE948E"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Narrated astronomy documentaries",
      "Cosmic distance comparisons",
      "Large-scale structure flythroughs"
    ],
    "demoTitle": "Beyond the Observable Universe",
    "duration": 24,
    "tech": [
      "Three.js perspective camera",
      "Seeded 3D particle fields",
      "Canvas 2D additive star sprites",
      "Procedural nebulae"
    ],
    "benchmark": "SEA (783K)"
  },
  {
    "id": "speculative-ship-systems",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 114,
    "title": "Speculative Ship Systems",
    "tagline": "Orbit a starship, peel back its armor and follow a pulse from the core to the exhaust.",
    "palette": [
      "#FFCC00",
      "#0A0B0D",
      "#F9E3C7",
      "#DA2139",
      "#71E8FF"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Fictional spacecraft tours",
      "Propulsion system cutaways",
      "Vehicle performance comparisons"
    ],
    "demoTitle": "Can the Kestrel’s Q-Drive Double Its Thrust?",
    "duration": 24,
    "tech": [
      "Three.js hard-surface modeling",
      "Sectioned hull meshes",
      "Projected callouts",
      "Procedural nebula"
    ],
    "benchmark": "Spacedock (480K)"
  },
  {
    "id": "canon-ship-turntable",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 115,
    "title": "Cinematic Ship Turntable",
    "tagline": "Orbit a weathered cargo tug, duck beneath its hull and measure the gap that makes the whole design work.",
    "palette": [
      "#101722",
      "#718499",
      "#D5D2BF",
      "#EB4828",
      "#FFC256"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Fictional spacecraft design critiques",
      "Vehicle scale comparisons",
      "Science fiction production design"
    ],
    "demoTitle": "Why Does the Magpie Have Such Long Legs?",
    "duration": 24,
    "tech": [
      "Three.js section-lofted hull and telescoping landing gear",
      "Procedural PMREM hangar lighting, panel wear and shadow mapping",
      "Perspective orbit and orthographic clearance grid",
      "Depth-layered Canvas scenery and silhouette wipes"
    ],
    "benchmark": "EC Henry (246K)"
  },
  {
    "id": "globaldata-3d-scale",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 116,
    "title": "Dark Studio 3D Scale Arena",
    "tagline": "Track a row of sculpted worlds from Hyperion to Ganymede, with their diameters suspended above the floor.",
    "palette": [
      "#000000",
      "#545454",
      "#343434",
      "#C0B9B3",
      "#BABDC4"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Moon and planet diameters",
      "Natural history specimens",
      "Object size comparisons"
    ],
    "demoTitle": "How Big Is Our Moon? 16 Worlds to Scale",
    "duration": 24,
    "tech": [
      "Three.js",
      "Procedural terrain and crater relief",
      "Planar reflections",
      "Perspective tracking"
    ],
    "benchmark": "Global Data (804K)"
  },
  {
    "id": "nasa-cosmos-sim",
    "station": "06-science-3d",
    "stationTitle": "How Things Work & 3D Cutaways",
    "order": 117,
    "title": "Scientific Orbital & Space Simulation",
    "tagline": "Follow light from an orbiting observatory to the warped image of a black hole’s disk.",
    "palette": [
      "#060606",
      "#1B1C30",
      "#80604E",
      "#9991B8",
      "#E1D6E7"
    ],
    "bgm": "docu_drone",
    "bestFor": [
      "Space observatories",
      "Stellar outflows",
      "Gravitational lensing"
    ],
    "demoTitle": "Light Around a Black Hole",
    "duration": 24,
    "tech": [
      "Three.js",
      "WebGL 2",
      "Schwarzschild ray table",
      "Procedural starfields"
    ],
    "benchmark": "NASA Goddard (1.72M)"
  },
  {
    "id": "domino-chain-3d",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 118,
    "title": "Exponential Domino Chain",
    "tagline": "A steel ball tips a five-centimetre domino. The thirtieth towers over the park at 101 metres.",
    "palette": [
      "#D9DEDA",
      "#596976",
      "#EFD9AC",
      "#908547",
      "#91BEED"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Compounding habits, strategy & leverage essays",
      "Startup flywheel, growth & viral loop explainers",
      "Financial compounding & systemic risk stories"
    ],
    "demoTitle": "The Thirtieth Domino",
    "duration": 24,
    "tech": [
      "Three.js ACES filmic daylight and PCF soft shadows",
      "Bevelled stone with recessed pips and centre bars",
      "Analytic edge pivots and moving contact constraints",
      "Seeded grass, treeline and instanced city blocks"
    ],
    "benchmark": "Domino effect simulation Dude (1.86M)"
  },
  {
    "id": "pareto-80-20-lever",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 119,
    "title": "Minimalist Productivity & Lever Diagram",
    "tagline": "Four iron weights, one gold ball. See how a small share of the work can drive most of the results.",
    "palette": [
      "#F8F8F8",
      "#009ECC",
      "#E9090B",
      "#F5B638",
      "#101013"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Sales concentration analysis",
      "Solopreneur time audits",
      "Business book summaries"
    ],
    "demoTitle": "The 80/20 Rule · Do More by Doing Less",
    "duration": 24,
    "tech": [
      "Three.js orthographic camera and articulated lever",
      "Canvas vector extrusion and hand-drawn lettering",
      "Analytic rolling contact and directional highlights"
    ],
    "benchmark": "Better Than Yesterday (2.62M)"
  },
  {
    "id": "desktop-stickman-studio",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 120,
    "title": "Desktop Stickman Animation",
    "tagline": "A stick figure steals the marquee tool and turns the tables on a very pushy cursor.",
    "palette": [
      "#191732",
      "#FF5724",
      "#FFBD54",
      "#10E6DC",
      "#346CFA"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Wordless physical comedy",
      "Creative software demos",
      "Coding stories"
    ],
    "demoTitle": "Cursor Rebellion: Animation vs Code",
    "duration": 24,
    "tech": [
      "Canvas 2D vector animation",
      "Two-bone inverse kinematics",
      "Three.js perspective debris",
      "Seeded ballistic sparks"
    ],
    "benchmark": "Alan Becker (30M)"
  },
  {
    "id": "mindset-minimal-ink",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 121,
    "title": "Minimal Ink Mindset Essays",
    "tagline": "A reader loses their place. A little red bell shows how to get it back.",
    "palette": [
      "#30302F",
      "#FAF7EF",
      "#FF6461",
      "#B6B5AD",
      "#454542"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Attention and habit explainers",
      "Everyday psychology stories",
      "Illustrated book lessons"
    ],
    "demoTitle": "The Noise Subtraction Principle",
    "duration": 24,
    "tech": [
      "Canvas 2D ink contours and hand lettering",
      "Three.js spatial thought orbits",
      "Damped balance and pendulum motion",
      "Seeded maze generation and route tracing"
    ],
    "benchmark": "A Better Mind (250K)"
  },
  {
    "id": "stick-qa-history",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 122,
    "title": "Stick-Figure History Q&A",
    "tagline": "The Americans came for a port. France offered an entire territory.",
    "palette": [
      "#507B9D",
      "#0B2B51",
      "#FFFCF1",
      "#D63245",
      "#F9C34D"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Short history documentaries",
      "Map-based explainers",
      "Deadpan political comedy"
    ],
    "demoTitle": "Why did France sell Louisiana?",
    "duration": 24,
    "tech": [
      "Canvas 2D jointed cutouts",
      "Three.js cloth projection",
      "Tricolor silhouette maps",
      "Deterministic pose timing"
    ],
    "benchmark": "History Matters (1.92M)"
  },
  {
    "id": "illustrated-civilization-story",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 123,
    "title": "Hand-Drawn Chalkboard History",
    "tagline": "A raised eyebrow, a clay impression and a question the Indus Valley left us.",
    "palette": [
      "#232726",
      "#242328",
      "#DCDCDC",
      "#171219",
      "#F3C441"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Illustrated history",
      "Archaeology explainers",
      "Character comedy"
    ],
    "demoTitle": "Can You Read This Seal?",
    "duration": 24,
    "tech": [
      "Canvas 2D ink paths",
      "Articulated cutouts",
      "Seeded paper grain",
      "Three.js orthographic seal projection"
    ],
    "benchmark": "Odd Compass (412K)"
  },
  {
    "id": "domain-knowledge-poster",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 124,
    "title": "Subject Map & Knowledge Poster",
    "tagline": "Follow a falling apple, a curved grid and a photon across one hand-lettered map of physics.",
    "palette": [
      "#FFBDA8",
      "#A9D9EF",
      "#DAADE2",
      "#ACD488",
      "#FFF6DD"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Subject overviews",
      "Illustrated book summaries",
      "Scientific family trees"
    ],
    "demoTitle": "The Map of Physics",
    "duration": 24,
    "tech": [
      "Hand-drawn vector lettering",
      "Seeded paper grain",
      "Three.js orbital projection",
      "Continuous map camera"
    ],
    "benchmark": "Domain of Science (1.67M)"
  },
  {
    "id": "cgpgrey-stick-logic",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 125,
    "title": "Monochrome Stick-Figure Logic",
    "tagline": "Nine pirates, three candidates and a single very important hat.",
    "palette": [
      "#050505",
      "#D4D4D4",
      "#B4B4B4",
      "#393F49",
      "#487EA4"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Voting systems",
      "Game theory",
      "Rules and incentives"
    ],
    "demoTitle": "Who Gets the Hat?",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Articulated stick figures",
      "Seeded paper texture",
      "Hard cuts and camera punches"
    ],
    "benchmark": "CGP Grey (6.7M)"
  },
  {
    "id": "schooloflife-vintage-collage",
    "station": "07-courses-books",
    "stationTitle": "Mindset, Psychology & Books",
    "order": 126,
    "title": "Vintage Paper-Collage Essay",
    "tagline": "Six paper portraits, two quiet people and a record that keeps skipping.",
    "palette": [
      "#CE9E54",
      "#F8D5B5",
      "#8C4845",
      "#8A6F42",
      "#60493B"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Dating and attachment",
      "Philosophical questions",
      "Illustrated book essays"
    ],
    "demoTitle": "Why them?",
    "duration": 24,
    "tech": [
      "Seeded paper grain",
      "Cut-paper puppets",
      "Two-colour ink animation",
      "Match cuts"
    ],
    "benchmark": "The School of Life (9.82M)"
  },
  {
    "id": "quantum-fluid-shader",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 127,
    "title": "Iridescent Wavefield",
    "tagline": "Domain-warped liquid shader resolving from organic turbulence into coherent wave interference.",
    "palette": [
      "#0F1117",
      "#1B1F2A",
      "#38BDF8",
      "#E2E8F0",
      "#F59E0B"
    ],
    "bgm": "minimal_zen",
    "bestFor": [
      "Frontier AI & foundation model launches",
      "Quantum computing & research keynotes",
      "Luxury deep-tech brand anthem films"
    ],
    "demoTitle": "Frontier Model v4 — Quantum Wave Architecture",
    "duration": 20,
    "tech": [
      "Three.js Physical World",
      "Instanced silver beads",
      "Radial standing-wave nodes",
      "Machined steel and brass"
    ]
  },
  {
    "id": "swiss-kinetic",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 128,
    "title": "Swiss Grid Typography",
    "tagline": "Exposed modular grid rules, International Orange slabs, and counter-sliding grotesk bands.",
    "palette": [
      "#F4F1EA",
      "#0D0D0D",
      "#FF3B00",
      "#2563EB",
      "#78716C"
    ],
    "bgm": "editorial_pulse",
    "bestFor": [
      "Design system & typography manifestos",
      "Architecture, brand identity & product principles",
      "Cultural commentary & creative studio reels"
    ],
    "demoTitle": "The Grid Is Not a Cage. It Is Clarity.",
    "duration": 20,
    "tech": [
      "Modular Column Grid",
      "Counter-Sliding Type",
      "Signal-to-Ink Matrix",
      "Diagonal Rhythm"
    ]
  },
  {
    "id": "cyberpunk-glitch",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 129,
    "title": "Industrial Glitch HUD",
    "tagline": "High-contrast yellow and carbon frames with chamfered type, telemetry matrices, and RGB cuts.",
    "palette": [
      "#0F1117",
      "#1B1F2A",
      "#F43F5E",
      "#22D3EE",
      "#F8FAFC"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "AI infrastructure, security & high-speed GPU launches",
      "Cybersecurity, Red-Team & Web3 protocol trailers",
      "High-energy gaming & hardware benchmark reels"
    ],
    "demoTitle": "Breach Protocol 99.8%: High-Voltage Neural Throughput",
    "duration": 20,
    "tech": [
      "Three.js Physical World",
      "Beveled obsidian sections",
      "Emissive crimson core",
      "Polished stone reflection"
    ]
  },
  {
    "id": "liquid-glass-manifesto",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 130,
    "title": "Liquid Glass & Serif Manifesto",
    "tagline": "Three turning optics bring a suspended pair of crimson and cobalt spheres into and out of focus.",
    "palette": [
      "#FBF9F5",
      "#14161C",
      "#E11D48",
      "#93C5FD",
      "#5A5E6B"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Design manifestos",
      "Luxury object reveals",
      "Material studies"
    ],
    "demoTitle": "Clarity · An Optical Mobile",
    "duration": 20,
    "tech": [
      "Three.js ACESFilmic tone mapping",
      "PCFSoftShadowMap soft shadows",
      "Physical World · gallery-daylight",
      "Lathed transmission optics"
    ]
  },
  {
    "id": "teded-editorial-cutout",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 131,
    "title": "Storybook Paper-Cut Animation",
    "tagline": "A breeze turns a dandelion's white filaments into a tiny traveler's parachute.",
    "palette": [
      "#86AEA2",
      "#5FB7A5",
      "#A5AF9D",
      "#5C6D45",
      "#F4AC9C"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Natural history",
      "Wordless science stories",
      "Visual metaphors"
    ],
    "demoTitle": "A One-Way Ticket on the Wind",
    "duration": 24,
    "tech": [
      "Canvas 2D",
      "Articulated cutouts",
      "Seeded paper grain",
      "Multiplane parallax"
    ],
    "benchmark": "TED-Ed (21M)"
  },
  {
    "id": "sports-telestrator",
    "station": "08-creative-brand",
    "stationTitle": "Cinematic Essays & Visual Craft",
    "order": 132,
    "title": "3D Sports Tactical Telestrator",
    "tagline": "A winger pulls a defender wide. Freeze the play, draw the passing lane and watch the move unfold.",
    "palette": [
      "#2BCE7D",
      "#128455",
      "#FFDA59",
      "#101827",
      "#F5FF40"
    ],
    "bgm": "minimal_pad",
    "bestFor": [
      "Football & basketball tactical breakdowns",
      "Competitive strategy & market positioning analogies",
      "Esports VOD reviews & frame-by-frame playbooks"
    ],
    "demoTitle": "Positional Play",
    "duration": 24,
    "tech": [
      "Three.js perspective camera",
      "Cel-shaded vector illustration",
      "Seeded letterpress type",
      "Freeze-frame telestration"
    ],
    "benchmark": "Tifo Football by The Athletic (1.83M)"
  },
  {
    "id": "glb-3d-showcase",
    "station": "01-product-launch",
    "stationTitle": "Product & App Showcases",
    "order": 133,
    "title": "Showcase Your Own 3D Model",
    "tagline": "Drop a .glb file exported from Blender into the template. Show your model in studio lighting, keep its animation and render both landscape and portrait video.",
    "palette": [
      "#070D18",
      "#46C2FF",
      "#9FB7CE",
      "#D98B4A",
      "#EAF4FF"
    ],
    "bgm": "cyber_grid",
    "bestFor": [
      "Custom Blender or open-source .glb product showcases",
      "Mechanical cutaways and sci-fi hardware launches",
      "Demos that need deterministic rigged animation capture"
    ],
    "demoTitle": "Orbital Relay · Deterministic GLB Stage",
    "duration": 16,
    "tech": [
      "GLTFLoader + DRACOLoader wrapper",
      "Auto-normalized Box3 stage fit",
      "THREE.AnimationMixer absolute-time scrub",
      "Readcheck 3D obstacle projection"
    ]
  }
];

export const DOORLESS_STATIONS: Array<{ id: string; title: string; count: number }> = (() => {
  const map = new Map<string, { title: string; count: number }>();
  for (const s of DOORLESS_STYLES) {
    const prev = map.get(s.station);
    if (prev) prev.count++;
    else map.set(s.station, { title: s.stationTitle, count: 1 });
  }
  return Array.from(map.entries()).map(([id, v]) => ({ id, title: v.title, count: v.count }));
})();
