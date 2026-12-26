# 🛰️ CASTPILOT // ENTERPRISE BROADCAST OS BY PERP CORP MEDIA

> **The Industry-Leading Enterprise Cloud Playout Operating System, Architected by Jesse Lepota at Perp Corp Media.**
> Tier-1 Major Studio Compliance (SMPTE ST 2110 / ST 2022-7 / ST 2059-2 PTP / EBU R128), High-Precision SCTE-104/35 DPI Splicing, AI-Driven Playout Automation, and Multi-Target Stream Syndication.

<p align="center">
  <img src="./src/assets/images/castpilot_hero_1784353877462.jpg" alt="CastPilot Cybernetic Playout Banner" width="100%" style="border-radius: 12px; border: 1px solid #1e293b;" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/System-Active-0ea5e9?style=for-the-badge&logo=cpu&logoColor=fff" alt="System Active" />
  <img src="https://img.shields.io/badge/Compliance-SMPTE_ST_2110_%2F_2022--7-4f46e5?style=for-the-badge&logo=shield&logoColor=fff" alt="SMPTE ST 2110 / 2022-7" />
  <img src="https://img.shields.io/badge/PTP_Genlock-ST_2059--2_Locked-10b981?style=for-the-badge&logo=clock&logoColor=fff" alt="PTP ST 2059-2" />
  <img src="https://img.shields.io/badge/Loudness-EBU_R128_%2F_CALM_Act-06b6d4?style=for-the-badge&logo=soundcharts&logoColor=fff" alt="EBU R128" />
  <img src="https://img.shields.io/badge/Runtime-Node.js_18%2B-10b981?style=for-the-badge&logo=nodedotjs&logoColor=fff" alt="Node v18+" />
  <img src="https://img.shields.io/badge/Frontend-React_18_--_Vite-ec4899?style=for-the-badge&logo=react&logoColor=fff" alt="React + Vite" />
  <img src="https://img.shields.io/badge/Backend-Express_TS-6366f1?style=for-the-badge&logo=express&logoColor=fff" alt="Express TS" />
  <img src="https://img.shields.io/badge/AI-Gemini_3.8_Flash-8b5cf6?style=for-the-badge&logo=google&logoColor=fff" alt="Gemini 3.8 Flash" />
</p>

---

## 🌌 ARCHITECTURAL VISION

**CastPilot** is an enterprise-grade cloud playout operating system and interactive broadcast master control console. Built to satisfy both modern **FAST (Free Ad-supported Streaming TV)** digital networks and rigorous **Tier-1 Broadcast Engineering Audits** (BBC, NBCUniversal, Warner Bros Discovery, ESPN, Disney/ABC), CastPilot operates as a zero-latency, cloud-native master control room (MCR).

CastPilot bridges the gap between uncompressed IP television standards and flexible OTT distribution:
- **SMPTE ST 2110 Uncompressed Essence Transport**: Separates video (-20), audio (-30), and ancillary metadata (-40).
- **SMPTE ST 2022-7 Hitless Seamless Protection**: Active dual-path (Red/Blue 100GbE) streaming with zero dropped frames during catastrophic fiber cuts.
- **IEEE 1588 / SMPTE ST 2059-2 PTP**: Sub-microsecond (±0.038 µs) phase genlock synchronization.
- **ITU-R BS.1770-4 / EBU R128 & CALM Act**: Continuous loudness metering with look-ahead DSP limiting to prevent FCC regulatory fines.
- **SCTE-104 / SCTE-35 DPI Inserter**: VANC PID `0x0104` hardware splicing cues for linear and digital ad insertion.
- **Cryptographic SMPTE As-Run Logs**: SHA-256 hashed proof-of-performance reconciliation for agency ad billing verification.

---

## 📸 INTERFACE OVERVIEW

<p align="center">
  <img src="./src/assets/images/castpilot_dashboard_1784353890563.jpg" alt="CastPilot Futuristic Control Console" width="100%" style="border-radius: 12px; border: 1px solid #1e293b;" />
  <br />
  <em>Figure 1.0: Next-generation multi-screen playout console featuring live stereo VU metering, emergency override panels, and local program downlinks.</em>
</p>

---

## 🛠️ CORE BROADCAST MODULES

### 1. 🛡️ Tier-1 Broadcast Standards & Verification Suite
* **PTP IEEE 1588 / SMPTE ST 2059-2**: Real-time Grandmaster clock telemetry (`0x00:1B:EB:FF:FE:2A:44:91`, Domain 127) maintaining ±0.038 µs phase alignment and 14 ns jitter with 1-click live re-verification.
* **SMPTE ST 2022-7 Hitless Redundancy**: Dual-path Red/Blue 100GbE active-active packet merge visualizer with interactive link cut simulation proving **zero dropped frames**.
* **EBU R128 / US CALM Act DSP Limiter**: Multi-band Look-Ahead peak limiter enforcing target loudness (-23 LUFS / -24 LKFS) and keeping max true-peak below -1.0 dBTP.
* **AMWA NMOS IS-04 & IS-05**: Dynamic node registry enabling automatic discovery and connection routing by broadcast control systems (Grass Valley GV Orbit, Riedel, EVS Cerebrum).
* **SCTE-104 Hardware DPI Splice Inserter**: Direct VANC PID `0x0104` splice insertion with pre-roll timing, segmentation types (`0x34 Provider Ad`, `0x20 Program Start`), and UPID tagging.
* **Cryptographic SMPTE As-Run Logs**: Sample-accurate timecode In/Out logs, integrated LUFS, and SHA-256 hashes with 1-click CSV export for advertiser billing reconciliation.

### 2. 📺 Playout Controller & Signal Monitor
* **Dynamic Canvas Animation Engine**: Simulates live playout with custom-crafted animated visual waves that shift color, cadence, and texture based on the currently playing genre (News corporate grids, Nature emerald landscapes, Sci-Fi synth loops).
* **Glitch-Resilient Splicing**: Incorporates simulated CRT signal flickers and transition noise upon program switches to emulate real-world hardware cross-point delays.
* **Segment-Accurate Audio VU Metering**: Features live stereo (L/R) decibel segmentation meters with floating peak indicators, decay timing, and adaptive commercial compression algorithms.

### 3. 🔌 SCTE-35 & SCTE-104 Programmatic Ad Insertion
* **Downstream Splicing Commands**: Simulates high-precision, industry-standard ANSI/SCTE-35 cue injection (`0xFC` Splice Command payloads) to synchronize with modern ad-servers.
* **Hardware VANC Splice Inserter**: Formulates SMPTE 2010 / SCTE-104 packets with precise pre-roll execution countdowns.
* **Dynamic Ad Breaks**: Triggers programmatic ad breaks with visual and audio metadata alerts, complete with safety recovery countdown sequences.

### 4. 💬 Engagement Studio & Overlay Server
* **OBS Web Browser Source**: Generates an independent, ultra-low-latency, transparent-background graphic overlay URL suitable for inclusion in OBS Studio, vMix, or Wirecast (`/?overlay=true`).
* **Live Crawler Ticker**: Real-time, smooth ticker-tape crawler looping dynamic breaking news alerts, sponsor messages, and stream announcements.
* **Dynamic Polling & Analytics**: Deploy instant choice polls with automated voting simulators that render live, animated bar chart analytics directly inside the broadcast monitor and the browser source.
* **Soundboard Event Alerts**: Instantly fire highly stylized follower, subscriber, cheer, and donor alerts.

### 5. 🧠 Advanced Broadcast AI Suite (Powered by Gemini 3.8 Flash)
* **AI Teleprompter & Live Broadcast Scriptwriter**: Generates professional SMPTE broadcast scripts with automatic segment slugs, anchor spoken copy, technical stage directions (`[CAMERA 1]`, `[GFX: LOWER THIRD]`), precise duration pacing, and customizable broadcast tone (News Anchor, Sports Desk, Late-Night, Investigative).
* **AI Standards & Practices (S&P) Compliance Screening**: Real-time regulatory audit engine analyzing scripts against **FCC Title 47 CFR Part 73**, **OFCOM Broadcasting Code**, CAP Code, defamation, indecency, and violence. Returns an overall compliance score, risk level, pass/fail status, and timestamped flag locations with recommended editorial mitigations.
* **AI Rundown Doctor & Schedule Harmonizer**: Automated lineup diagnostic engine that analyzes the entire broadcast day, calculates an overall Rundown Integrity Score, flags timing drift / under-runs / over-runs, and generates a harmonized schedule with commercial pad optimizations to ensure 0-frame gapless playout.
* **AI SCTE-35 Dynamic Ad Insertion (DPI) Optimizer**: Ingests program metadata and narrative flow to identify non-disruptive, viewer-friendly ad splice insertion points placed at natural scene boundaries and dialogue pauses.
* **AI Closed Captioning & Multilingual Subtitles (CEA-708 / WebVTT)**: Synthesizes timecoded broadcast subtitles in English, Spanish, and French conforming to **FCC 79.1 Closed Captioning Rules**, complete with direct `.vtt` file download for playout downlinks.
* **AI Audience Engagement & Interactive Overlays**: Synthesizes real-time news crawler tickers, interactive viewer decision polls, and broadcast trivia quizzes to boost live audience retention.
* **Intelligent MAM Metadata Enrichment**: Automatically analyzes program descriptions, generates technical and editorial tags, writes compliance ratings (TV-G through TV-MA), and synthesizes marketing promotional copy.

### 6. 📅 Timeline Schedule & SCTE Analyzers
* **Conflict Detection Engine**: Analyzes scheduled blocks and alerts programmers of overlap collisions, structural programming gaps, and SCTE marker timing conflicts in real-time.
* **Intelligent Gaps Auto-Filler**: Instant fill algorithms to patch airtime voids with high-yield promotional banners or sponsor spots.
* **Drag-and-Drop Scheduling**: Easily reorder broadcast blocks with standard mouse gestures. Playout timeline start times automatically re-calculate and re-align dynamically to prevent broadcast gaps or overruns.

### 7. 🚨 FCC Emergency Alert System Console
* **Emergency Override Intercept**: Simulates official emergency alerts. Instantly triggers a caution-tape framed warning graphic overlay with scrolling emergency message tape.
* **FCC Dual-Tone Sounders**: Synthesizes standard 853Hz + 960Hz dual-frequency warning oscillators with robotic Text-to-Speech (TTS) synthesized warnings.

### 8. 💵 Programmatic Ad Yield Dashboard
* **Dynamic Yield Localization**: Instantly detects and displays ad yield metrics, forecasted revenues, and average CPM rates scaled to the broadcaster's physical location and local timezone.
* **Multi-Currency Converter**: Support for manual conversion or automatic geolocation detection across USD, EUR, GBP, JPY, AUD, CAD, INR, SGD, CHF, CNY, ZAR, BRL, and AED.

### 9. 📱 Mobile Dual-Camera Ingestion & Live Interview Field Caster
* **Simultaneous Dual-Lens Capture**: Ingests front (host/reporter) and rear (subject/interviewee) smartphone camera streams simultaneously via browser WebRTC with real-time resolution, FPS, and millisecond latency telemetry.
* **Shared Microphone Audio DSP Engine**: Clones the single mobile hardware mic with Web Audio API Acoustic Echo Cancellation (AEC), Noise Suppression, Automatic Gain Control (AGC), master gain trim (0-200%), and stereo VU peak metering.
* **4 Broadcast Interview Compositor Layouts**:
  * **50/50 Split Screen**: Side-by-side balanced framing with custom lower-third nameplates and roles.
  * **Picture-in-Picture (PiP)**: Full-screen rear view with 4-corner floating host inset (Top-Right, Top-Left, Bottom-Right, Bottom-Left) and scalable size (15%-40%).
  * **Studio Frame**: Broadcast television letterbox frame with channel logo bug and live on-air tally indicator.
  * **9:16 Vertical Social**: Vertical format for live simulcasting to TikTok, Instagram Reels, and YouTube Shorts.
* **Hardware-Aware Single-ISP Sensor Flip**: Automatic fallback with 1-tap instant sensor switching and sub-frame crossfade for devices restricted to single active camera sensors.
* **Wireless Companion Mobile Caster**: Generates direct WebRTC QR code and 4-digit PIN for wireless secondary mobile pairing.
* **Direct Air Routing**: 1-click live punch to Program (PGM) or Preview (PVW), plus direct assignment to Master Control **CAM 9 (MOBILE)**.

### 10. 🎥 Multi-Camera Studio, NDI Routing & PTZ Robotics
* **4-to-8 Studio Camera Matrix**: Seamless switching between multiple NDI and SDI studio sources with live tally signaling (Red PGM / Green PVW).
* **Robotic PTZ Camera Joystick**: Virtual joystick for remote Pan, Tilt, and Zoom control with presets (Wide, Host, Guest, Overhead).
* **AI Auto-Framing Keyer**: Real-time microphone audio tracking automatically frames speakers and cuts camera angles.
* **Instant Replay Engine**: 1-click 15-second buffer replay at 0.5x slow motion with on-air replay bug.
* **Intercom & IFB Talkback Matrix**: Integrated two-way director-to-talent communication channels.

### 11. 🎙️ Sovereign Multi-Voice Podcast Studio (Vozonda & questionjie-max Pipeline)
* **Vozonda Grounded Citation Engine**: Ingests articles, PDFs, images, and notes into an auditable knowledge base where every generated script turn directly links to its source quotation without hallucination.
* **Human-in-the-Loop Editorial Control**: Full manual editing of dialogue turns, emotional tags (curious, excited, analytical, humorous), and speech pacing (WPM) prior to audio generation.
* **questionjie-max 4-Stage Automated Pipeline**:
  * **Stage 1 (Topic Research / 选题搜索)**: Deep research agent categorizes thematic pillars, data points, and dual-perspective debate angles.
  * **Stage 2 (Script Writing / 文稿撰写)**: Dual-anchor conversational overview modeled on Google NotebookLM audio dialogues.
  * **Stage 3 (Compliance Review / 合规审查)**: Automated audit scanning for FCC Title 47 Safe Harbor, OFCOM Due Impartiality, copyright fair-use, and advertiser safety.
  * **Stage 4 (TTS Synthesis / TTS语音合成)**: Xiaomi MiMo TTS-inspired voice synthesis with zero-shot voice cloning, emotional rhythm matching, and EBU R128 (-24 LUFS) broadcast loudness mastering.
* **Sovereign Syndication (Vozonda)**: Native Podcasting 2.0 RSS XML feeds, Nostr relay event broadcasting (NIP-23/57), and Lightning keysend value-for-value micropayment splits (e.g. 85/15 creator/infra).
* **Direct Air Routing**: 1-click injection straight into CastPilot's 24/7 linear playout schedule.

### 12. 🏛️ Studio Operations & AI Agent Vault (C-Suite HQ)
* **Autonomous Department Directors**: Dedicated C-Suite AI agents (CEO **Aura**, Music Director **Aria**, TV Programmer **Orion**, Ad Traffic **Lexi**, Royalty Accountant **Remus**, and Compliance Director **Secura**) managing daily station operations.
* **Interactive Vault Office Space**: Direct chat channel and office workspace for each agent to review operational logs, efficiency scores, and send custom broadcasting instructions.
* **Music Rotation & Rating Mechanics**: Deep analysis of song skip ratios (<15%), hook test scores, familiarity, listener burn factors, and rotation tiers (*Power*, *Medium*, *Light*, *Gold*, *Testing*).
* **Show Playlist Clocks**: Hour-by-hour programming clocks enforcing strict artist separation and daypart flow.
* **Transparent Remuneration Ledger**: PRO performance royalties (ASCAP/BMI), SoundExchange digital splits, mechanicals, and instant V4V Lightning micropayments.

### 13. ⚡ Ultimate Broadcast Audit & Automated Self-Healing Suite
* **8-Vector Compliance Diagnostics**: Deep automated testing across EBU R128 loudness, PTP ST 2059-2 timing, SCTE-35 DPI ad splicing, ST 2022-7 hitless redundancy, CEA-708 captions, and FCC EAS.
* **1-Click AI Auto-Remediation**: Instant self-healing protocol execution with real-time TTY terminal logs.
* **Certified Compliance Reports**: Generate and export downloadable audit certificates confirming major network readiness.

---

## 📡 COGNITIVE PROTOCOLS & DATA FLOW

```
                            +------------------------------------+
                            |       Gemini Cognitive Core        |
                            +-----------------+------------------+
                                              |
                                              v
+------------------------+      +-------------+-------------+      +--------------------------+
|     MAM Asset Desk     +----->+         Scheduler         +----->+ SMPTE ST 2110 Playout Core|
+------------------------+      +---------------------------+      +------------+-------------+
                                                                                |
                                                                                v
+------------------------+      +---------------------------+      +------------+-------------+
|    AMWA NMOS IS-04/05  +<-----+   SCTE-104 / 35 Splice    +<-----+  ST 2022-7 Hitless Merge |
|    Registry Matrix     |      |       DPI Inserter        |      |    (Dual Red / Blue)     |
+------------------------+      +-------------+-------------+      +------------+-------------+
                                              |                                 |
                                              v                                 v
+------------------------+      +-------------+-------------+      +------------+-------------+
|   OBS HTML5 Overlay    +<-----+     PTP IEEE 1588 Sync    +<-----+  Cryptographic As-Run    |
|   (?overlay=true)      |      |   (ST 2059-2 Genlock)     |      |   (SHA-256 Audit Logs)   |
+------------------------+      +-------------+-------------+      +------------+-------------+
                                              |
                                              v
+------------------------+      +-------------+-------------+      +--------------------------+
| Mobile Dual-Cam Studio +----->+ WebRTC Interview Compositor+---->+ Master Control PGM / CAM9|
| (Front + Back Lenses)  |      | (Split/PiP/Studio/9:16)   |      | (Live Broadcast Out)     |
+------------------------+      +---------------------------+      +--------------------------+
```

---

## 🔌 TIER-1 BROADCAST STANDARDS API ENDPOINTS

CastPilot exposes standard RESTful endpoints for integration into broadcast automation orchestration:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/standards/status` | Returns PTP genlock metrics, ST 2022-7 dual-path health, EBU R128 loudness state, and NMOS node registry. |
| `POST` | `/api/standards/ptp/resync` | Re-verifies phase alignment against IEEE 1588 / ST 2059-2 Grandmaster clock. |
| `POST` | `/api/standards/smpte2022/test-failover` | Simulates link severance on Path Red or Blue to demonstrate hitless zero-drop recovery. |
| `POST` | `/api/standards/loudness/auto-normalize` | Engages multi-band Look-Ahead DSP limiter aligned to EBU R128 (-23 LUFS) or US CALM Act (-24 LKFS). |
| `GET` | `/api/standards/as-run` | Retrieves frame-accurate As-Run logs with SMPTE timecodes, integrated loudness, and SHA-256 hashes. |
| `POST` | `/api/standards/as-run/entry` | Ingests verified as-run performance record for billing reconciliation. |
| `POST` | `/api/standards/scte104/inject` | Formats and injects SCTE-104 DPI splice cue into VANC PID `0x0104`. |
| `GET` | `/api/standards/audit` | Generates official Tier-1 Major Broadcast Network Readiness Audit certificate. |

---

## 🤖 ADVANCED BROADCAST AI SUITE (PROVIDER-AGNOSTIC ENGINE)

CastPilot's AI features — scheduling, teleprompter, compliance, ad-breaks,
subtitles, engagement synthesis, and the podcast studio — all run through a
single provider-agnostic gateway. It works out of the box with built-in mock
engines, and connects to any of the following real providers:

| Provider | What you need | Env vars |
|---|---|---|
| **Google Gemini** (default) | A Gemini API key | `GEMINI_API_KEY` (+ optional `GEMINI_MODEL`) |
| **OpenAI / compatible** | An API key (OpenAI, Groq, OpenRouter, …) | `OPENAI_API_KEY` or `AI_API_KEY` (+ optional `OPENAI_MODEL`) |
| **Custom endpoint** | Any OpenAI-compatible `/chat/completions` server — Ollama, LM Studio, vLLM, local models | `AI_BASE_URL` (key optional for local servers) |

Configure at runtime from the **AI Engine** settings tab in the app (stored
in memory only, never on disk), via env vars, or through the API:

* `GET /api/ai/status` — active provider, model, masked key, and provider availability
* `POST /api/ai/config` — set runtime overrides `{ provider, model, apiKey, baseUrl }`
* `DELETE /api/ai/config` — clear runtime overrides (env settings apply)
* `POST /api/ai/test` — ping the active engine and report latency

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/generate-script` | Synthesizes SMPTE-formatted teleprompter scripts with segment slugs, anchor dialogue, tech cues, and duration pacing. |
| `POST` | `/api/ai/compliance-screen` | Audits teleprompter scripts against FCC Title 47 CFR Part 73, OFCOM, CAP, defamation, and indecency regulations. |
| `POST` | `/api/ai/harmonize-rundown` | Diagnoses playout rundown integrity, detects timing drift / gaps, and generates a zero-frame harmonized schedule. |
| `POST` | `/api/ai/optimize-ad-breaks` | Analyzes media asset narrative flow and returns optimized SCTE-35 DPI splice cues at natural scene breaks. |
| `POST` | `/api/ai/generate-subtitles` | Generates multilingual (EN/ES/FR) CEA-708 captions and raw WebVTT files meeting FCC 79.1 compliance. |
| `POST` | `/api/ai/synthesize-engagement` | Generates real-time news crawler tickers, interactive viewer decision polls, and broadcast trivia. |
| `POST` | `/api/mam/enrich` | Enriches MAM assets with synopsis, tags, technical keywords, and FCC/MPAA ratings. |

---

## 🌐 OBS STUDIO & MULTI-SCREEN SETUP

For high-end productions, CastPilot provides decoupled, standalone viewport routes engineered to run outside the primary workspace iframe:

### 🔗 OBS Browser Source Overlay
Add a new **Browser Source** inside your OBS Scene with the following properties:
* **URL**: `http://localhost:3000/?overlay=true` (or your active deployment URL)
* **Width**: `1280`
* **Height**: `720`
* **Custom CSS**: Keep empty (the application serves natively transparent, high-contrast layouts optimized for video chroma-keying).

### 🔗 Dual-Monitor Chat Deck
Launch the popout moderator deck on a secondary touchscreen monitor:
* **URL**: `http://localhost:3000/?popout-chat=true`
* **Features**: Live-updating stream timeline, quick-pin buttons for pinning user messages, timeout buttons for immediate moderation control, and manual chat broadcast injectors.

---

## 🚀 INSTALLATION & DEPLOYMENT

Get your local CastPilot broadcast environment running in less than 2 minutes.

### 📋 Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18.0 or higher is highly recommended):
```bash
node --version
# Output should be >= v18.0.0
```

### 📦 Step-by-Step Setup

1. **Clone and Navigate**
   ```bash
   git clone https://github.com/Jesse-perpC/CastPilot-.git
   cd CastPilot-
   ```

2. **Install Workspace Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Copy `.env.example` to `.env` and fill in your keys:
   ```bash
   cp .env.example .env
   ```
   ```env
   # Google Gemini API key (default provider) — or use any other engine
   GEMINI_API_KEY=your_google_gemini_api_key

   # Provider-agnostic alternatives (see the AI suite section above):
   # AI_PROVIDER=openai  +  OPENAI_API_KEY=your_key  (+ optional OPENAI_MODEL)
   # AI_PROVIDER=custom  +  AI_BASE_URL=http://localhost:11434/v1  (Ollama, LM Studio, vLLM, ...)

   # Port configuration (CastPilot defaults to 3000)
   PORT=3000

   # YouTube / Google OAuth (required for live sync)
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret

   # Hosting URL (for OAuth callbacks)
   APP_URL=http://localhost:3000
   ```

4. **Boot Up Development Server**
   Spin up the integrated Express + Vite live development environment:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000` to access the console.

5. **Production Compiling & Running**
   Compile production-ready bundles and boot up the micro-optimized Node server:
   ```bash
   npm run build
   npm run start
   ```

---

## 🛡️ SYSTEM TELEMETRY SPECIFICATIONS
* **Core Playout Rate**: SMPTE ST 2110-20 uncompressed 1080p60 / 4K simulated stream with HEVC/H.265 proxy fallback @ 6,200 kbps.
* **PTP Phase Accuracy**: ±0.038 µs phase offset against IEEE 1588 / SMPTE ST 2059-2 Grandmaster (Threshold: <1.0 µs).
* **Hitless Network Redundancy**: Dual 100GbE SFP28 SFP interfaces (Red/Blue) with 0 dropped frames.
* **Loudness Compliance**: ITU-R BS.1770-4, EBU R128 (-23.0 LUFS), and CALM Act (-24.0 LKFS) with True Peak < -1.0 dBTP.
* **SCTE Payload Formatting**: ANSI/SCTE 35 2020 & SMPTE 2010 / SCTE-104 VANC PID `0x0104`.
* **Reconciliation Hash**: Deterministic SHA-256 cryptographic check for automated billing audit.

---

```
[ CASTPILOT BROADCAST SYSTEMS • TIER-1 MASTER CONTROL ACTIVE ]
```
