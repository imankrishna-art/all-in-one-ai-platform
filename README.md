<div align="center">
  <img src="./public/logo-full.jpg" alt="All in One AI Platform Logo" width="190" />

  <h1>All in One AI Platform</h1>
  <p><strong>A clean, glassmorphic, multi-provider AI chat workspace with editorial Serif typography in English & Bengali.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Version-1.0-111111?style=flat-square" alt="Version 1.0" />
    <img src="https://img.shields.io/badge/React-18-2563EB?style=flat-square" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind-3-0EA5E9?style=flat-square" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Privacy-100%25%20LocalStorage-16A34A?style=flat-square" alt="LocalStorage Privacy" />
  </p>

  <p>
    <strong>Developed By ANKAN BERA</strong> · <strong>ANKAN CORPORATION</strong><br />
    Email: <a href="mailto:imankrishna@gmail.com">imankrishna@gmail.com</a> ·
    Portfolio: <a href="https://ankancorporation.netlify.app/">ankancorporation.netlify.app</a> ·
    GitHub: <a href="https://github.com/ANKANBERA">github.com/ANKANBERA</a>
  </p>
</div>

---

## Overview

**All in One AI Platform** brings **OpenRouter**, **Hugging Face**, and **NVIDIA NIM** into a single refined web chat experience inspired by the clarity of ChatGPT, Gemini, and Claude — redesigned with an original **White + Light Gray (`#F8F8F8`) + Black** glassmorphic light theme (plus Dark mode) and book-like **Serif typography** (`Source Serif 4` / `Newsreader` for English and `Noto Serif Bengali` for Bengali; `JetBrains Mono` reserved strictly for code).

> **Note:** Version `1.0` focuses purely on the All-in-One AI Chat Platform. A native mobile app and built-in IDE are planned for future releases.

---

## Key Features

- **Local Onboarding Flow**
  - Name & Email login saved exclusively in `localStorage` with a smooth welcome animation.
  - Provider picker with authentic vector logos for **OpenRouter**, **Hugging Face**, and **NVIDIA NIM**.
  - Secure masked API key setup with show/hide toggle, Save/Change Key, Clear Key, and optional *Skip for now*.
- **Editorial Desktop & Mobile Layout**
  - **Desktop**: Always-visible left glassmorphic sidebar (`+ New Chat`, Recent Chats, Developer Card, Settings, Help, `GET APP`), centered top bar with `Ctrl+K` search and `GET APP`, and crisp centered reading column.
  - **Mobile (`390px`-friendly)**: Slide-over hamburger drawer + thumb-friendly 4-tab bottom bar (**Home / Chat / Models / Settings**).
- **Live Free Model Discovery (Bottom Sheet)**
  - Fetches live free models from:
    - **OpenRouter**: `https://openrouter.ai/api/v1/models` (`:free` and `pricing.prompt == 0`)
    - **Hugging Face**: `https://router.huggingface.co/v1/models` with fallback to `https://huggingface.co/api/models`
    - **NVIDIA NIM**: `https://integrate.api.nvidia.com/v1/models` with graceful CORS fallback demo list
  - Includes live search, provider switcher tabs, skeleton loaders, `Live` / `Fallback List` badges, and retry button.
- **Rich Output Formatting**
  - GitHub-Flavored Markdown (`react-markdown` + `remark-gfm`)
  - macOS-style syntax-highlighted code boxes (`highlight.js`) with filename header (e.g. `index.html`), line numbers, **Copy**, and **Download** buttons
  - Embedded interactive SVG **Bar & Line Charts** from ` ```chart ` JSON blocks
  - Responsive scrollable tables, headings, bold, lists, blockquotes, links, and inline code
- **Voice System**
  - **Voice-to-Text** via Web Speech API (automatically adapts between Bengali `bn-IN` and English `en-US`)
  - **Read Aloud** on assistant replies via `speechSynthesis`
- **Full Settings Panel**
  1. Theme: **Light (default)** / **Dark**
  2. Font Size: **Small / Medium / Large**
  3. Language: **বাংলা / English** (instant UI switching)
  4. Provider Change: **OpenRouter / Hugging Face / NVIDIA NIM**
  5. API Key Change / Clear Key
  6. Clear All Chat History (inline confirmation)
  7. About & Account Switch
- **100% Client-Side Privacy**
  - No backend database. API keys, profile info, settings, and chat history stay strictly in browser `localStorage`.

---

## Sample Chats Included on First Launch

- **AI Website Code** — Complete `index.html` hero code box + throughput bar chart + model table
- **Travel Plan Idea** — 3-day Darjeeling & Kalimpong itinerary in Bengali with budget chart
- **Python Learning Roadmap** — 8-week study plan with Python code box + practice hours line chart

---

## Tech Stack

- **React 18** + **TypeScript 5** + **Vite 6**
- **Tailwind CSS 3** with custom HyperOS / iOS frosted glass tokens
- **react-markdown** + **remark-gfm** + **highlight.js**
- **lucide-react** crisp icons
- **Google Fonts**: `Source Serif 4`, `Newsreader`, `Noto Serif Bengali`, `JetBrains Mono`

---

## Local Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Type-check and build production bundle
pnpm build
```

---

## Getting Free API Keys

| Provider | Free Key Portal |
| :--- | :--- |
| **OpenRouter** | https://openrouter.ai/keys |
| **Hugging Face** | https://huggingface.co/settings/tokens |
| **NVIDIA NIM** | https://build.nvidia.com/ |

---

## Developer Credit

- **Platform Name:** All in One AI Platform
- **Developer:** ANKAN BERA
- **Organization:** ANKAN CORPORATION
- **Email:** imankrishna@gmail.com
- **Portfolio:** https://ankancorporation.netlify.app/
- **GitHub:** https://github.com/ANKANBERA
- **Version:** 1.0
