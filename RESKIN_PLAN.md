# Claude Cockpit UI Reskin Plan

## Goal
Apply the Claude-Cowork visual design ("skin") to Claude Cockpit while keeping the existing Tauri backend and Max subscription streaming functionality.

## Reference
- Source UI: https://github.com/DevAgentForge/Claude-Cowork
- Target: Claude Cockpit (this repo)

## Design System Applied
| Element | Value | Description |
|---------|-------|-------------|
| Primary Surface | `#FFFFFF` | White |
| Surface Cream | `#FAF9F6` | Warm cream background |
| Surface Secondary | `#F5F4F1` | Slightly darker cream |
| Accent (Claude Orange) | `#D97757` | Buttons, highlights |
| Text Primary | `#1A1915` | Dark ink |
| Text Muted | `#6B6B66` | Secondary text |
| Font | Söhne (fallback: system-ui) | Claude's brand font |

## Progress

### Phase 1: Basic Reskin - COMPLETED ✅

- [x] **CSS Color Palette** - Updated `src/index.css` with Claude-Cowork color variables
- [x] **Tailwind Config** - Extended `tailwind.config.js` with custom color classes
- [x] **App.tsx Layout** - Restyled main layout with:
  - Fixed 280px sidebar with cream background
  - Draggable title bar areas for window movement
  - New Task button styling
  - Status indicator with ping animation
  - Main content area with title bar
- [x] **ChatPanel.tsx** - Restyled with:
  - Claude-Cowork message bubble styling
  - Fixed bottom input with gradient fade
  - Circular send/stop buttons
  - Shimmer loading animation
  - Tool use/result cards with icons
- [x] **DirectoryPicker.tsx** - Updated with:
  - Folder icon styling
  - Recent directories list
  - Active state highlighting
- [x] **ModelSelector.tsx** - Updated with:
  - Segmented control style (pill buttons)
  - Active state with shadow
- [x] **SessionPicker.tsx** - Updated with:
  - Session cards with hover states
  - Delete button on hover
  - Active session accent styling
- [x] **McpStatus.tsx** - Updated with:
  - Ping animation for connected servers
  - Badge-style server indicators

## Files Modified
1. `src/index.css` - Complete rewrite with new color system
2. `tailwind.config.js` - Extended with custom colors and shadows
3. `src/App.tsx` - New layout structure and styling
4. `src/components/ChatPanel.tsx` - New message and input styling
5. `src/components/DirectoryPicker.tsx` - New folder picker styling
6. `src/components/ModelSelector.tsx` - Segmented control styling
7. `src/components/SessionPicker.tsx` - Session cards styling
8. `src/components/McpStatus.tsx` - Server status badges

## Future Enhancement (Phase 2)
The user has expressed interest in a 3-panel layout with:
- Center: Artifact preview panel (PowerPoint, images, files)
- Right sidebar: Progress tracking, Artifacts list, Context files

This is NOT part of the current reskin - it's a feature addition for later.

Reference screenshot: `C:\Users\snahrup\Downloads\Claude Cowork Output_Artifact display area and Progress Tracking sections on right-side.jpg`

## How to Test
```bash
cd claude-cockpit
npm run tauri dev
```

## Key Tailwind Classes Available
```
Surfaces: bg-surface, bg-surface-cream, bg-surface-secondary, bg-surface-tertiary
Text: text-ink-900, text-ink-800, text-ink-700, text-muted
Accent: bg-accent, text-accent, hover:bg-accent-hover, bg-accent-subtle
Status: text-success, text-error, text-info, bg-success-light, bg-error-light
Borders: border-ink-900/5, border-ink-900/10, border-ink-900/20
Shadows: shadow-soft, shadow-card, shadow-elevated
Animation: animate-shimmer, animate-ping
```
