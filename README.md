# Twitter Clone MVP

A Twitter-style social networking application MVP built with **Next.js (App Router)**, **Express**, and **TypeScript**.

> **Current stage:** Task 01 — Initial Project Scaffolding (frontend + backend boilerplate, design-system foundation, Storybook, and API health-check connectivity).

---

## Architecture Overview

```text
+-----------------------------------+       HTTP GET /health        +-----------------------------------+
|  Frontend (apps/web)              | ----------------------------> |  Backend API (apps/api)           |
|  Next.js App Router + TypeScript  |                               |  Express + TypeScript + Zod       |
|  Tailwind CSS + shadcn/ui +       | <---------------------------- |  Central Error Handling           |
|  TanStack Query + Storybook       |       JSON Health Response    |  (Future: Supabase, Socket.io,    |
+-----------------------------------+                               |   Cloudinary)                     |
                                                                    +-----------------------------------+
```

### Repository Structure

```text
twitter-clone-mvp/
├── apps/
│   ├── api/                 # Express + TypeScript backend
│   │   ├── src/
│   │   │   ├── config/      # Zod-validated environment configuration
│   │   │   ├── middleware/  # Request validation & central error handling
│   │   │   ├── routes/      # Express route definitions
│   │   │   ├── services/    # Business logic layer
│   │   │   ├── utils/       # Typed error classes and helpers
│   │   │   ├── app.ts       # Express app configuration (without listen)
│   │   │   └── server.ts    # HTTP server entry point & graceful shutdown
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/                 # Next.js App Router + TypeScript frontend
│       ├── .storybook/      # Storybook configuration
│       ├── src/
│       │   ├── app/         # App Router pages and root layout
│       │   ├── components/  # Reusable UI primitives and feature components
│       │   ├── lib/         # API client and class-name utilities
│       │   ├── providers/   # TanStack Query client provider
│       │   └── styles/      # Tailwind CSS v4 & CSS variable design tokens
│       ├── components.json  # shadcn/ui configuration
│       ├── next.config.ts
│       ├── package.json
│       └── tsconfig.json
├── .env.example             # Safe environment variable placeholders
├── .gitignore
├── DECISIONS.md             # Architecture & scaffolding decision log
├── package.json             # npm workspaces root scripts
├── README.md
└── TWITTER_CLONE_MASTER_PROJECT_BLUEPRINT.md
```

---

## Local Setup & Running

### 1. Prerequisites

- **Node.js** >= 20
- **npm** >= 10

### 2. Install Dependencies

From the repository root:

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` at the repository root (or configure per app):

```bash
cp .env.example .env
```

Default local values:
- `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000`
- `PORT=4000`
- `CORS_ORIGIN=http://localhost:3000`

> **Security note:** Never commit `.env` or prefix server-only secrets with `NEXT_PUBLIC_`.

### 4. Run Locally

Run both backend and frontend together from the root:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 — Express backend (http://localhost:4000)
npm run dev:api

# Terminal 2 — Next.js frontend (http://localhost:3000)
npm run dev:web
```

Run Storybook (component documentation on `http://localhost:6006`):

```bash
npm run storybook
```

---

## Available Scripts

| Command | Scope | Description |
| --- | --- | --- |
| `npm run dev` | Root | Runs both Express API and Next.js web concurrently |
| `npm run dev:api` | Backend | Starts Express server with `tsx watch` |
| `npm run dev:web` | Frontend | Starts Next.js dev server on port 3000 |
| `npm run build` | Both | Compiles backend TypeScript and builds Next.js app |
| `npm run typecheck` | Both | Runs `tsc --noEmit` on both workspaces |
| `npm run lint` | Frontend | Runs ESLint (`eslint-config-next`) |
| `npm run storybook` | Frontend | Starts Storybook dev server on port 6006 |
| `npm run build-storybook` | Frontend | Builds static Storybook into `apps/web/storybook-static` |
