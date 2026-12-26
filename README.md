<div align="center">
  <img src="./public/logo-full.jpg" alt="All in One AI Platform Logo" width="160" />

  <h1>All in One AI Platform</h1>
  <p><strong>Compact, Chrome-fit, installable PWA chat workspace with 13 AI providers — Free &amp; No-Card first.</strong></p>

  <p>
    <a href="https://imankrishna-art.github.io/all-in-one-ai-platform/">
      <img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-111111?style=flat-square" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/Providers-13-2563EB?style=flat-square" alt="13 Providers" />
    <img src="https://img.shields.io/badge/PWA-Installable-16A34A?style=flat-square" alt="Installable PWA" />
    <img src="https://img.shields.io/badge/Version-1.0-52525B?style=flat-square" alt="Version 1.0" />
  </p>

  <p>
    <strong>Developed By ANKAN BERA</strong> · <strong>ANKAN CORPORATION</strong><br />
    Email: <a href="mailto:imankrishna@gmail.com">imankrishna@gmail.com</a> ·
    Portfolio: <a href="https://ankancorporation.netlify.app/">ankancorporation.netlify.app</a> ·
    GitHub: <a href="https://github.com/ANKANBERA">github.com/ANKANBERA</a>
  </p>
</div>

---

## Live Website (PWA + GitHub Pages)

**https://imankrishna-art.github.io/all-in-one-ai-platform/**

Click **GET APP** in the Top Bar or Sidebar to install it directly as a standalone **Mobile / Desktop PWA** (with offline shell caching, custom launcher icons, splash screen, and shortcuts).

---

## Supported AI Providers (13 Total)

### Free / No-Card (Recommended — Default)
1. **OpenRouter** (`Main`) — 700+ models including live `:free` chat models
2. **Pollinations / Puter** (`No Key Demo`) — instant anonymous chat directly in browser
3. **Groq** — ultra-fast free tier LPU inference
4. **Google Gemini** — official AI Studio free key (`generativelanguage.googleapis.com/v1beta/openai`)

### Multi-Model Gateways (1 Key → Hundreds of Models)
5. **NanoGPT** — 900+ models
6. **Vercel AI Gateway** — 400+ models
7. **Requesty** — smart unified router
8. **Together AI** — open-weight cloud models
9. **CometAPI** — 500+ models
10. **AI/ML API** — 500+ models

### Local / Offline
11. **Ollama (Local)** — runs privately at `http://localhost:11434/v1` (customizable URL, no key needed)

### Optional (Not Default)
12. **NVIDIA NIM** — optional user-supplied key
13. **Hugging Face** — optional user-supplied token

---

## Features

- **Compact ChatGPT / Gemini / Gmail–inspired UI** — clean white `#FFFFFF` surface, `#F7F7F8` sidebar, hairline borders, tight spacing, zero overflow on Desktop (`1440px`) and Mobile (`390px`)
- **Installable PWA** — `manifest.webmanifest`, service worker (`sw.js`), `beforeinstallprompt` install button, iOS Safari instructions, `192px / 512px / maskable` icons, fast splash screen
- **Clean Sans (default) + Editorial Serif toggle** (`Inter` / `Hind Siliguri` or `Source Serif 4` / `Noto Serif Bengali`)
- **Light (default) / Dark Theme** + **Small / Medium / Large** font scale + **বাংলা / English** instant UI switching
- **Rich Markdown, Code & Charts** — syntax-highlighted code boxes with Copy & Download, touch horizontal-scroll tables, and SVG Bar/Line charts
- **Voice Input & Read Aloud** — Web Speech API (Bengali & English)
- **100% LocalStorage Privacy** — API keys, settings, profile, and chats never leave your browser

---

## Local Development

```bash
pnpm install
pnpm dev
pnpm build
```
