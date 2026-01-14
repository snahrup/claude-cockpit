# Claude Cockpit - Handoff Document

## Quick Start

| Field | Value |
|-------|-------|
| **Project** | claude-cockpit |
| **Goal** | Unified personal Claude interface—chat + agentic + file ops in one app |
| **Stack** | Tauri 2.0, React, TypeScript, Tailwind |
| **Priority** | Function over form. Performance parity with terminal. |

---

## User's Vision

### What This Is

A **unified Claude client** that combines:
- Conversational chat (Claude Desktop style)
- Agentic file/terminal ops (Claude Code style)  
- Non-coding task automation (Cowork style)
- MCP server integrations

One interface for everything. Not just coding—**everything**.

### What This Is NOT

- A Claude Code GUI (too narrow)
- A Claude Desktop clone (too limited)
- A pretty prototype that gets abandoned (must be daily-driver quality)

### Why Build It

Existing options have friction:
- **Terminal Claude Code**: Functional but rough UX for all-day use
- **Windsurf**: Requires IDE open, nuances frustrating
- **Claude Desktop**: Clunky, slow, feels locked to specific directory
- **Cowork**: macOS only, no Windows support yet
- **AionUI**: Chat components are poor quality

Steve wants ONE interface, customized to HIS workflow.

---

## Critical Constraints

### 1. Must Use Max Subscription (NON-NEGOTIABLE)

No separate API billing. The app spawns `claude` CLI as subprocess, which authenticates against existing Max plan. Direct Anthropic API calls are NOT acceptable.

### 2. Performance Parity

Must feel as fast as terminal. No lag, no bloat. If it's slower than CLI, it's worthless.

### 3. Function Over Form

No fancy UI for V1. Clean Tailwind, minimal styling. Ship ugly, iterate pretty.

### 4. Incremental Features

Only add features based on real usage. No speculative "cool features."

---

## Technical Approach

### Core Architecture

```
┌─────────────────────────────────────────────────────────┐
│                Claude Cockpit (Tauri 2.0)               │
├─────────────────────────────────────────────────────────┤
│   React Frontend (TypeScript + Tailwind)                │
│   ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│   │ Chat Panel  │ │ Dir Picker  │ │ MCP Status  │       │
│   └─────────────┘ └─────────────┘ └─────────────┘       │
├─────────────────────────────────────────────────────────┤
│   Stream Manager (Tauri shell API)                      │
│   - Spawns claude subprocess                            │
│   - Pipes stdin/stdout as JSON streams                  │
│   - Handles session lifecycle                           │
└───────────────────────────┬─────────────────────────────┘
                            │
                            ▼ stdin/stdout (JSON)
                     ┌──────────────┐
                     │  claude CLI  │ → Max Plan Auth
                     └──────────────┘
```

### Why This Works

Claude Code CLI v2.0.62 has first-class streaming support:

```bash
claude --output-format stream-json \
       --input-format stream-json \
       --include-partial-messages
```

Returns structured JSON, not ANSI terminal output. No parsing hacks needed.

### Key CLI Flags

| Flag | Purpose |
|------|---------|
| `--output-format stream-json` | Real-time JSON streaming |
| `--input-format stream-json` | Send commands as JSON |
| `--include-partial-messages` | Get chunks as they arrive |
| `-c, --continue` | Resume last session |
| `-r, --resume [id]` | Resume any session |
| `--mcp-config` | Load MCP servers |
| `--add-dir` | Grant directory access |
| `--model` | Model selection |

### Tech Stack

| Layer | Tech | Rationale |
|-------|------|-----------|
| Runtime | Tauri 2.0 | Lightweight (~20MB RAM vs Electron's 150MB+) |
| Frontend | React 18 | Familiar, fast, good streaming support |
| Styling | Tailwind | Utility-first, no build complexity |
| Language | TypeScript | Type safety for stream parsing |
| IPC | Tauri shell API | Native subprocess spawning |

---

## V1 Scope (MVP)

### Must Have

1. **Chat Panel**
   - Streaming message display
   - User input field
   - Message history (current session)

2. **Directory Picker**
   - Select working directory for agentic tasks
   - Display current directory
   - Quick-switch recent directories

3. **Session Management**
   - Auto-persist sessions
   - Resume last session on launch
   - Session picker (list recent)

4. **Model Selector**
   - Dropdown: Opus, Sonnet, Haiku
   - Persists preference

5. **MCP Status**
   - Simple badges showing connected MCPs
   - Red/green status indicators

6. **Subprocess Manager**
   - Spawn claude with correct flags
   - Handle streaming JSON parsing
   - Graceful process lifecycle

### NOT in V1

- Fancy UI / Glassmorphism
- File tree browser
- Diff viewer
- Multi-project tabs
- Sub-agent visibility
- Custom MCP panels
- Parallel task queue

---

## Future Roadmap

### V2 - MCP Integration
- Custom UI widgets per MCP server
- Visual MCP quick actions
- Enhanced status panel

### V3 - Multi-Agent
- Sub-agent spawn notifications
- Activity feed per agent
- Parallel task queue with status
- Inspect/pause/cancel agents

### V4 - Polish
- Tahoe Glass UI theme
- Custom hotkeys
- Advanced session management

---

## Project Structure

```
claude-cockpit/
├── src/
│   ├── main.tsx              # React entry
│   ├── App.tsx               # Main layout
│   ├── components/
│   │   ├── ChatPanel.tsx     # Message display + input
│   │   ├── DirectoryPicker.tsx
│   │   ├── ModelSelector.tsx
│   │   ├── McpStatus.tsx
│   │   └── SessionPicker.tsx
│   ├── hooks/
│   │   ├── useClaudeStream.ts  # Subprocess + JSON parsing
│   │   └── useSession.ts       # Session persistence
│   └── lib/
│       └── streamParser.ts     # JSON stream handling
├── src-tauri/
│   ├── src/
│   │   └── main.rs           # Tauri backend (minimal)
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

---

## Getting Started (For Claude Code)

1. Initialize Tauri + React project
2. Set up subprocess spawning with shell API
3. Implement JSON stream parser for claude output
4. Build minimal chat UI
5. Add directory picker
6. Add session management
7. Test against real claude CLI

**First milestone:** Send a message, see streaming response. Everything else is iteration.

---

## Key Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Tauri over Electron | 10x lighter, same capabilities |
| Auth | Subprocess (not API) | Must use Max plan, no separate billing |
| UI | Minimal Tailwind | Function first, polish later |
| Streaming | JSON mode | CLI has native support, no ANSI parsing |

---

## Reference: Claude CLI Help Output

```
Usage: claude [options] [command] [prompt]

Key flags for this project:
  --output-format <format>    "stream-json" for realtime streaming
  --input-format <format>     "stream-json" for JSON input
  --include-partial-messages  Get chunks as they arrive
  -c, --continue              Continue most recent conversation
  -r, --resume [value]        Resume by session ID
  --mcp-config <configs...>   Load MCP servers from JSON
  --add-dir <directories...>  Additional directory access
  --model <model>             Model selection (sonnet, opus, etc.)
```

Full help output available in project docs.
