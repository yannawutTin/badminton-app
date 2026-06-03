# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Non-standard Next.js version

This project uses **Next.js 16.2.7** and **React 19.2.4** — versions that postdate Claude's training data. APIs, conventions, and file structure may differ from what you know. **Before writing any code that touches Next.js-specific behavior, read the relevant guide in `node_modules/next/dist/docs/`.** Heed deprecation notices in those docs.

Known non-obvious gotcha: for slow client-side navigations, `Suspense` alone is not enough — you must also export `unstable_instant` from the route. See `node_modules/next/dist/docs/01-app/02-guides/instant-navigation.mdx`.

## Commands

```bash
# Development server
pnpm dev        # or: npm run dev

# Production build
pnpm build

# Lint
pnpm lint       # runs eslint

# No test suite configured yet
```

Use `pnpm` as the primary package manager (pnpm-lock.yaml is present).

## Architecture

This is a **Next.js App Router** project. All routes live under `app/` using the file-system router:

- `app/layout.tsx` — root layout; sets up Geist fonts via CSS variables (`--font-geist-sans`, `--font-geist-mono`) and wraps all pages
- `app/page.tsx` — home route (`/`)
- `app/globals.css` — global styles; imports Tailwind v4 via `@import "tailwindcss"` and defines CSS custom properties under `@theme inline`

**Path alias:** `@/*` maps to the project root (e.g., `@/app/...`, `@/components/...`).

## Styling

Tailwind CSS v4 is used. The v4 config syntax differs from v3:
- No `tailwind.config.js` — configuration goes via `@theme` blocks in CSS
- Import via `@import "tailwindcss"` (not `@tailwind base/components/utilities`)
- Custom tokens are defined with `@theme inline { ... }` in `globals.css`

Dark mode uses `prefers-color-scheme` media query (not a `.dark` class toggle).
