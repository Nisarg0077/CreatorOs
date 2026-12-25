<div align="center">

# CreatorOS

**A local-first, AI-powered desktop operating system for YouTube creators.**

Plan ideas, organize research, draft scripts, simulate feed packaging, and track competitors—all inside a single desktop workspace backed by SQLite.

<p>
  <img src="https://img.shields.io/badge/Electron-44-47848F?style=flat-square&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/SQLite-Drizzle_ORM-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
</p>

</div>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Supported AI Providers](#supported-ai-providers)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [Architecture & Security](#architecture--security)
- [Data & Backups](#data--backups)
- [Contributing](#contributing)

---

## Overview

YouTube creators often juggle separate tools for video ideas, research links, scripts, thumbnails, SEO notes, and competitor benchmarks. **CreatorOS** brings that entire lifecycle into one fast, offline-capable desktop app powered by your choice of local or cloud LLM.

---

## Features

| Module | What it does |
| :--- | :--- |
| **Command Center Dashboard** | Pipeline snapshot, channel metrics, goals and milestones, traffic source breakdown, retention simulator, and preset AI prompts. |
| **Idea Vault & Content Board** | Kanban board with drag-and-drop across 9 stages (`Idea` → `Research` → `Scripting` → `Recording` → `Editing` → `Thumbnail` → `Scheduled` → `Published` → `Archived`), list view, and a tabbed inspector for concept specs, research, script preview, thumbnail mockup, and post-upload metrics. |
| **Research Workspace** | Per-video repository for web links, text snippets, and brainstorm notes with one-click AI insight summaries. |
| **Script Studio** | Debounced autosaving markdown editor with live word count, estimated speaking duration, and AI actions (conversational rewrite, hooks, B-roll ideas, CTAs, custom prompts). |
| **Metadata & Packaging Studio** | YouTube search and sidebar feed simulator, AI title & chapter generator, competitor tag extractor (YouTube Data API), keyword discovery matrix, and pre-shoot / editing checklists. |
| **Competitor Analysis** | SQLite-backed tracker for niche channels—subscribers, strengths, weaknesses, thumbnail/editing/hook styles, and takeaway notes. |
| **Multi-Project & `⌘K` Search** | Switch between channel workspaces and instantly search ideas, projects, and views with `⌘K` / `Ctrl+K`. |
| **Appearance & Themes** | Dark and Light modes with curated palettes, custom accent/canvas colors, font family, font scale, border stroke, and glow controls. |

---

## Supported AI Providers

Configure your provider directly under **Settings → AI Models Setup**:

| Provider | Category | Default Endpoint | Default Model |
| :--- | :--- | :--- | :--- |
| **Ollama** | Local (Offline) | `http://127.0.0.1:11434` | `llama3.2` |
| **OpenRouter** | Aggregator | `https://openrouter.ai/api/v1` | `deepseek/deepseek-chat` |
| **OpenCode / Custom** | OpenAI-Compatible | `https://opencode.ai/inference/v1` | `opencode-agent` |
| **OpenAI** | Cloud | `https://api.openai.com/v1` | `gpt-4o-mini` |
| **DeepSeek** | Cloud | `https://api.deepseek.com/v1` | `deepseek-chat` |
| **Groq** | Cloud | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| **Anthropic Claude** | Cloud | `https://api.anthropic.com/v1` | `claude-3-5-sonnet-20241022` |
| **Google Gemini** | Cloud | `https://generativelanguage.googleapis.com` | `gemini-1.5-flash` |

---

## Tech Stack

- **Desktop:** Electron, `tsup`, `electron-builder`
- **Frontend:** Next.js 16 (static export), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Zustand
- **Database & Validation:** SQLite (`@libsql/client`), Drizzle ORM, Zod

---

## Getting Started

### Prerequisites

- **Node.js** 20 or later
- **npm**
- *(Optional)* [Ollama](https://ollama.com) installed and running locally for offline AI:
  ```bash
  ollama pull llama3.2
  ```

### Installation

```bash
git clone https://github.com/SrLimbachiya/CreatorOs.git
cd CreatorOs
npm install
```

### Development

```bash
npm run dev
```

Starts the Next.js renderer at `http://localhost:3000`, builds and watches the Electron main/preload scripts via `tsup`, and launches the desktop window.

### Production Build & Packaging

```bash
npm run typecheck
npm run build
npm run package
```

Built installers are written to `dist-package/`.

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server and Electron together |
| `npm run dev:renderer` | Start only the Next.js renderer dev server |
| `npm run dev:main` | Watch and rebuild Electron main/preload scripts |
| `npm run build` | Export the Next.js static site (`out/`) and build Electron main (`dist/main/`) |
| `npm run build:renderer` | Build the Next.js static export |
| `npm run build:main` | Bundle main/preload scripts and copy SQLite migrations |
| `npm run typecheck` | Run TypeScript checking (`tsc --noEmit`) |
| `npm run package` | Build and package the desktop app into `dist-package/` |
| `npm run db:generate` | Generate Drizzle SQLite migrations |
| `npm run db:push` | Push schema changes to SQLite |

---

## Project Structure

```text
CreatorOs/
├── src/
│   ├── app/                  # Next.js App Router entry, layout, and global CSS
│   ├── components/
│   │   ├── AppShell.tsx      # Sidebar, header, ⌘K search, and theme engine
│   │   ├── ui/               # Shared UI components (AppleSelect, AppleButton, etc.)
│   │   └── views/            # Dashboard, Idea Vault, Research, Script, Metadata, Competitors, Settings
│   ├── hooks/
│   │   └── useStore.ts       # Zustand state management
│   ├── lib/
│   │   ├── ai-providers.ts   # AI provider presets and defaults
│   │   ├── ipc.ts            # Typed renderer IPC client (with web preview mocks)
│   │   └── theme-presets.ts  # Dark/light palettes and luminance helpers
│   ├── main/
│   │   ├── ai/service.ts     # Provider routing, timeouts, and connection testing
│   │   ├── db/               # Drizzle schema, client, and SQL migrations
│   │   ├── main.ts           # Electron lifecycle, app:// protocol, IPC handlers
│   │   ├── preload.ts        # Context-isolated window.electron bridge
│   │   ├── security.ts       # Electron safeStorage encryption helpers
│   │   └── validation.ts     # Zod schemas for IPC payload validation
│   └── types/
│       └── global.d.ts       # TypeScript definitions for window.electron
├── drizzle.config.ts
├── next.config.mjs
├── tailwind.config.js
└── tsup.config.ts
```

---

## Architecture & Security

- **Context Isolation:** The renderer runs with `contextIsolation: true` and `nodeIntegration: false`, communicating through a typed `window.electron` preload bridge.
- **IPC Validation:** Main-process IPC handlers validate payloads with **Zod** before writing to SQLite.
- **Encrypted Credentials:** Stored AI and YouTube API keys are encrypted at rest via Electron **`safeStorage`** when available.
- **Request Hardening:** Gemini keys are sent in request headers (`x-goog-api-key`) rather than query strings, and all AI requests enforce timeouts.
- **Protocol & Navigation Guards:** The production `app://` protocol verifies resolved file paths stay inside `out/`, disables immutable caching for HTML, and routes external `http(s)` links to the system browser.

---

## Data & Backups

- **Database Location**
  - **Development:** `./creatoros.db` in the project root
  - **Production:** `creatoros.db` inside Electron's `userData` directory
- **Backup, Restore & Reset:** Open **Settings → Database Console** to export a full JSON snapshot (`projects`, `ideas`, `scripts`, `competitors`, `analytics`, `settings`), restore from backup inside a SQLite transaction, or reset tables cleanly.

---

## Contributing

Contributions, bug reports, and feature ideas are welcome.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-change`)
3. Run `npm run typecheck` and `npm run build`
4. Commit your changes and open a pull request
