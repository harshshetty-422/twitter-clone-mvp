# Architecture & Engineering Decision Log

This document records technical choices, rejected alternatives, and trade-offs made during the development of the Twitter Clone MVP.

---

## 1. Repository & Workspace Structure (Task 01)

- **Chosen:** Monorepo using **npm workspaces** with `apps/web` (Next.js frontend) and `apps/api` (Express backend).
- **Rejected alternatives:** Separate Git repositories; or putting Express routes inside Next.js API routes.
- **Why:** npm workspaces keep frontend and backend cleanly separated with independent `package.json`, `tsconfig.json`, and deployment boundaries (Vercel for `apps/web`, always-on Node server on Render/Railway for `apps/api`), while allowing a single `npm install` and root convenience scripts (`npm run dev`, `npm run typecheck`). Putting the backend inside Next.js serverless routes was rejected because an always-on Express server cleanly supports persistent Socket.io connections in upcoming stages.
- **Trade-offs:** Requires careful separation of environment variables (`NEXT_PUBLIC_*` vs server-only `.env`) so secrets never leak to the browser.

## 2. Backend Validation & Error Handling Foundation (Task 01)

- **Chosen:** **Zod** schema validation (`validateRequest` middleware and `env.ts` startup validation) paired with a typed `AppError` class and central Express error middleware.
- **Rejected alternatives:** Ad-hoc `if/else` checks inside route handlers or unvalidated `process.env` reads.
- **Why:** Validating environment variables at startup prevents silent misconfiguration, and centralising request validation + error formatting ensures consistent JSON error responses across all future endpoints without `any` casts.

## 3. Design System & Component Documentation (Task 01)

- **Chosen:** **Tailwind CSS v4** with CSS variable design tokens (`--background`, `--foreground`, `--primary`, `--success`, `--destructive`, etc.), **shadcn/ui**-style primitives (`Button`, `Card`, `Badge`), and **Storybook** (`@storybook/nextjs-vite`).
- **Rejected alternatives:** Hard-coded Tailwind colors inside pages or shipping uncustomized default component library styles.
- **Why:** Central CSS variables support consistent theming and light/dark mode from day one, and separating presentational views (like `ApiStatusView`) from data-fetching containers (`ApiStatusCard`) keeps Storybook stories deterministic and clean.

---

*Upcoming decisions (Database, Authentication, Real-time Notifications, Image Hosting, and Production Hosting) will be documented here as they are finalized in Day 2+.*
