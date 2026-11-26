<div align="center">

  <img src="./client/public/siri-icon.png" alt="Siri GPT Logo" width="128" height="128" style="border-radius: 28px; box-shadow: 0 10px 30px rgba(56, 189, 248, 0.35);" />

  # ?? Siri GPT
  ### Next-Generation Conversational AI with Real-Time Voice Mode & Canvas

  <p align="center">
    <b>A premium ChatGPT-inspired conversational experience with Apple Siri aesthetics, powered by discrete diffusion LLMs (Inception Mercury) & Atria ASI.</b>
  </p>

  <div>
    <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Bun-1.0+-FBF0DF?style=for-the-badge&logo=bun&logoColor=black" alt="Bun" />
    <img src="https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
  </div>

</div>

---

## ?? Overview

**Siri GPT** bridges the gap between ultra-responsive generative intelligence and multimodal conversational UI. Inspired by Apple's Siri orb aesthetics and OpenAI's ChatGPT Canvas, Siri GPT delivers lightning-fast token streaming, interactive voice conversation, markdown code synthesis, deep research citations, and full session persistence.

Powered by **Inception Labs Mercury 2** (Diffusion-based discrete LLM) and **Atria ASI**, responses generate at speeds up to 5-10x faster than traditional autoregressive transformers.

---

## ? Key Features

| Category | Feature | Description |
| :--- | :--- | :--- |
| ??? **Voice Mode** | **Live Siri Orb & ElevenLabs AI** | Reactive HTML5 Canvas visualizer paired with ultra-realistic ElevenLabs Indian female voice synthesis |
| ? **Speed** | **Mercury Diffusion AI** | High-velocity discrete diffusion generation with zero autoregressive bottleneck |
| ?? **Conversational UX** | **Clean ChatGPT Canvas** | Progressive markdown streaming, code highlighting, copy buttons, read-aloud TTS, and response regeneration |
| ?? **Design & Theme** | **Apple Siri Glow** | Dark / Light / System auto-detection with smooth glassmorphism and animated accents |
| ?? **Interactive Canvas** | **Code & Text Editor** | Side-by-side interactive sandbox with syntax highlighting and file downloads |
| ??? **Storage** | **Local SQLite** | Persistent chat histories, pinned conversations, timestamps, and custom persona settings |
| ?? **Security** | **Zero Client Leakage** | API keys (ElevenLabs, Inception, Atria) securely guarded on server-side environment (`/api/tts`) |

---

## ??? Interactive Voice Mode Architecture

Siri GPT's Voice Mode combines real-time microphone capture with Web Audio API spectral frequency analysis:

```mermaid
flowchart LR
    A[??? User Voice Input] --> B[Web Speech API / STT]
    B --> C[Mercury 2 / Atria LLM]
    C --> D[Streaming Text Output]
    D --> E[Web Speech Synthesis / TTS]
    E --> F[AnalyserNode Web Audio]
    F --> G[?? Dynamic Siri Orb Canvas]
```

- **Orb States:**
  - ?? **Idle**: Organic breathing glow with smooth cyan-purple-pink gradient oscillation.
  - ?? **Listening**: Scales dynamically in real time matching user voice amplitude and frequency bands.
  - ?? **Thinking**: High-speed swirling planetary halo with light trails.
  - ??? **Speaking**: Harmonic fluid wave deformation synchronized to spoken audio playback.

---

## ??? Tech Stack

- **Frontend**: [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/)
- **Backend**: [Express](https://expressjs.com/), [Bun](https://bun.sh/) / [Node.js](https://nodejs.org/)
- **Database**: [SQLite](https://www.sqlite.org/) via `better-sqlite3`
- **Audio Processing**: Web Audio API (`AudioContext`, `AnalyserNode`)
- **AI Models Supported**:
  - `Inception Mercury 2` (Diffusion LLM, ultra-low latency, 128k context)
  - `Inception Mercury 2.5` (Deep reasoning diffusion engine, 260k context)
  - `Atria-Dawn` (Analytical reasoning by Atria ASI)

---

## ?? Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/siri-gpt.git
cd siri-gpt
```

### 2. Install Dependencies
```bash
# Using Bun (Recommended)
bun install
cd client && bun install && cd ..

# Or using npm
npm install
cd client && npm install && cd ..
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and insert your API keys:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3001
AI_NAME=Siri GPT
DEFAULT_MODEL=mercury-2

# Inception API
INCEPTION_BASE_URL=https://api.inceptionlabs.ai/v1
INCEPTION_API_KEY=your_inception_api_key_here

# Atria API
ATRIA_BASE_URL=https://api.atria-asi.ai/v1
ATRIA_API_KEY=your_atria_api_key_here

# ElevenLabs Realistic Voice Mode (Indian Female / Siri Voice)
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
ELEVENLABS_MODEL_ID=eleven_multilingual_v2
```

### 4. Build Frontend & Run (Full-Stack / Local / VPS)
```bash
# Build production frontend
cd client && bun run build && cd ..

# Launch full-stack server
bun run server/src/index.ts
```

Open your browser and navigate to:
```
http://localhost:3001
```

---

## ? Deploy to Vercel (1-Click Ready)

Siri GPT is pre-configured with `vercel.json` for seamless zero-config deployment on Vercel:

1. Import this repository in your [Vercel Dashboard](https://vercel.com/new).
2. Keep the default settings:
   - **Framework Preset**: Vite
   - **Build Command**: `cd client && npm install && npm run build`
   - **Output Directory**: `client/dist`
3. Click **Deploy**!
4. Once deployed, open your live Vercel URL, click **Add API Key** (or Settings ? API Keys), enter your free Inception API key, and you're ready to chat!

---

## ?? Project Directory Layout

```
siri-gpt/
??? client/                      # React frontend application
?   ??? public/
?   ?   ??? siri-icon.png        # Siri GPT App Logo
?   ?   ??? favicon.png          # Browser favicon
?   ??? src/
?   ?   ??? components/
?   ?   ?   ??? ChatArea.tsx     # Message thread, welcome screen, categories
?   ?   ?   ??? ChatMessage.tsx  # Code rendering, markdown, copy & actions
?   ?   ?   ??? SiriOrb.tsx      # Canvas sound-wave visualizer
?   ?   ?   ??? VoiceModal.tsx   # Real-time full-screen voice conversation
?   ?   ?   ??? CanvasModal.tsx  # Interactive code/text editing sandbox
?   ?   ?   ??? Sidebar.tsx      # Search, history, pinned chats, theme switcher
?   ?   ?   ??? SettingsModal.tsx# Custom instructions & voice pitch controls
?   ?   ??? context/             # Global chat & conversation state
?   ?   ??? types/               # TypeScript schemas & contracts
?   ??? vite.config.ts
??? server/                      # Express backend API & static host
?   ??? src/
?       ??? index.ts             # Server entry point
?       ??? routes/              # SSE streaming, chat history, export
?       ??? services/            # Inception & Atria AI connectors
??? data/                        # Persistent SQLite storage
??? .env.example                 # Environment template
??? README.md
```

---

## ?? Contributing

Contributions, feature suggestions, and pull requests are warmly welcomed!
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## ?? License

Distributed under the **MIT License**. See `LICENSE` for more information.

<div align="center">
  <sub>Crafted with ?? for next-gen conversational AI experiences.</sub>
</div>
