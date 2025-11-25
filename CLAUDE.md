# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Start dev server at http://localhost:3000

# Build & Production
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## Architecture

This is a Next.js 16 project using the App Router with:
- **React 19** with Server Components by default
- **TypeScript** with strict mode enabled
- **Tailwind CSS v4** for styling (via PostCSS)
- **Geist font** family (sans and mono variants)

### Project Structure

```
app/
├── layout.tsx    # Root layout with font configuration
├── page.tsx      # Home page (Server Component)
├── globals.css   # Global styles and Tailwind imports
└── favicon.ico
```

### Path Aliases

Use `@/*` to import from the project root (configured in `tsconfig.json`).

### ESLint Configuration

Uses ESLint 9 flat config with `eslint-config-next` for Core Web Vitals and TypeScript rules.
