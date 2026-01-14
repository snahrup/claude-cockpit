# Claude Cockpit

A unified personal Claude interface—chat, agentic file ops, and task automation in one app.

## What Is This?

A Tauri + React app that wraps the `claude` CLI, giving you:
- Conversational chat (Claude Desktop style)
- Agentic file/terminal operations (Claude Code style)
- Non-coding task automation (Cowork style)
- MCP server integrations

One cockpit for everything Claude can do.

## Why?

- Terminal Claude Code is powerful but rough UX
- Claude Desktop is clunky and slow
- Cowork is macOS only
- This is YOUR interface, YOUR way

## Tech Stack

- **Tauri 2.0** - Lightweight native runtime (~20MB vs Electron's 150MB+)
- **React 18** - Frontend framework
- **TypeScript** - Type safety
- **Tailwind** - Utility-first styling

## Key Feature

Uses `claude` CLI subprocess with JSON streaming—**bills against your existing Max subscription**, no separate API costs.

## Getting Started

See `.handoff/HANDOFF.md` for complete project context and technical approach.

## Status

🚧 In development
