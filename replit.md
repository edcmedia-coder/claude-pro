# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Claude Code Clone (Expo Mobile App)
- **Path**: `artifacts/claude-code-clone/`
- **Preview**: `/`
- **Description**: A full-featured Claude Code clone for mobile with cinematic dark theme
- **AI**: Google Gemini API (free tier, user provides key in Settings)
- **Features**:
  - Full chat interface with real-time streaming responses
  - Skills system (install from store, create custom, toggle on/off)
  - Agents system (create custom agents with system prompts, model selection, skill attachment)
  - Conversation history with search and grouping
  - Settings with API key management, model selection, streaming toggle
  - Code blocks with syntax-aware rendering, copy button
  - Markdown rendering (headers, bold, italic, inline code, lists)
  - Animated typing indicator
  - Cinematic dark theme (amber/orange accent, dark backgrounds)
- **Storage**: AsyncStorage for all persistence
- **Models**: gemini-2.0-flash, gemini-2.0-flash-lite, gemini-1.5-pro, gemini-1.5-flash
