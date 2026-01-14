# 🚀 Claude Cockpit

**One interface. Every capability. Zero compromises.**

Claude Cockpit is a unified command center for Claude—combining conversational chat, agentic file operations, and task automation into a single, lightning-fast desktop app.

No more juggling between terminal, Claude Desktop, and IDE plugins. No more waiting for Cowork to hit Windows. Just *you* and Claude, working the way *you* want.

---

<!-- 
## 📸 Screenshots

### Main Interface
![Main Interface](./assets/screenshots/main-interface.png)
*Clean, focused, fast. Your conversation front and center.*

### Agentic Mode
![Agentic Mode](./assets/screenshots/agentic-mode.png)
*Point Claude at a folder and watch it work.*

### Session Management
![Sessions](./assets/screenshots/sessions.png)
*Pick up any conversation exactly where you left off.*

### MCP Status Panel
![MCP Status](./assets/screenshots/mcp-status.png)
*All your integrations at a glance.*

-->

---

## 💡 Why Claude Cockpit?

| The Problem | The Solution |
|-------------|--------------|
| Terminal Claude Code is powerful but... *terminal* | Beautiful GUI with full streaming |
| Claude Desktop feels sluggish and limited | Lightweight Tauri app (~20MB RAM) |
| Cowork is macOS only | Windows-first, cross-platform ready |
| Switching between tools breaks your flow | One cockpit for everything |
| API billing adds up fast | **Uses your Max subscription—$0 extra** |

---

## ⚡ Features

### 🎯 Unified Interface
Chat when you need to think. Go agentic when you need to *do*. Same window, seamless switching.

### 🔥 Blazing Fast
Built on Tauri, not Electron. We're talking 20MB RAM, sub-second startup, and streaming responses that feel instant.

### 📁 Agentic File Ops
Point Claude at any folder. Organize files, generate spreadsheets from screenshots, draft reports from scattered notes—just like Cowork, but on Windows. Today.

### 💬 Real Conversations
Full chat history, session persistence, pick up where you left off. Your context is never lost.

### 🔌 MCP Ready
All your Model Context Protocol servers—Notion, GitHub, Chrome, Desktop Commander—visible and accessible.

### 💰 No Extra API Costs
Subprocess wrapper means you're using your existing Claude Max subscription. Not a single extra dollar.

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Runtime** | Tauri 2.0 | 10x lighter than Electron |
| **Frontend** | React 18 | Fast, familiar, streaming-ready |
| **Styling** | Tailwind CSS | Utility-first, zero bloat |
| **Language** | TypeScript | Type-safe stream parsing |
| **Backend** | Claude CLI | Native JSON streaming mode |

---

## 🚦 Roadmap

### V1 — Foundation *(In Progress)*
- [x] Project scaffolding
- [ ] Subprocess stream manager
- [ ] Chat panel with streaming
- [ ] Directory picker
- [ ] Session management
- [ ] Model selector
- [ ] MCP status indicators

### V2 — MCP Integration
- [ ] Custom UI panels per MCP server
- [ ] Quick action buttons
- [ ] Enhanced status panel

### V3 — Multi-Agent Visibility
- [ ] Sub-agent spawn notifications
- [ ] Parallel task queue
- [ ] Agent activity feed
- [ ] Pause/cancel individual agents

### V4 — Polish
- [ ] Custom theming
- [ ] Keyboard shortcuts
- [ ] Advanced session management

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) (for Tauri)
- [Claude CLI](https://docs.anthropic.com/claude-code) authenticated with Max subscription

### Installation

```bash
# Clone the repo
git clone https://github.com/snahrup/claude-cockpit.git
cd claude-cockpit

# Install dependencies
npm install

# Run in development
npm run tauri dev
```

### Build for Production

```bash
npm run tauri build
```

---

## 🔑 The Secret Sauce

Claude Cockpit leverages Claude CLI's native JSON streaming mode:

```bash
claude --output-format stream-json \
       --input-format stream-json \
       --include-partial-messages
```

This means:
- ✅ Real-time streaming (not waiting for full responses)
- ✅ Structured JSON (no ANSI terminal parsing)
- ✅ Full session management (continue, resume, fork)
- ✅ Your Max subscription (no API key needed)

---

## 🤝 Contributing

This is a personal project, but if you're interested in the concept, feel free to fork and make it your own.

---

## 📜 License

Private repository. All rights reserved.

---

<p align="center">
  <strong>Stop switching. Start shipping.</strong><br>
  <em>Claude Cockpit — Your AI, your way.</em>
</p>
