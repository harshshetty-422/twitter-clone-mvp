# Project Learning Notes — Task 01 (Initial Scaffolding)

These notes explain the foundational concepts used in `twitter-clone-mvp` in plain language, tied directly to the actual files in this repository.

---

## 1. What is a Monorepo?

A **monorepo** (monolithic repository) keeps multiple related applications inside **one Git repository** instead of creating a separate Git repo for each one.

In our project:
- `apps/web/` holds the **frontend** (what the user sees in the browser).
- `apps/api/` holds the **backend** (the server that validates requests and talks to future databases/services).
- Both live together inside `twitter-clone-mvp/`, sharing one `.gitignore`, `.env.example`, `README.md`, and `DECISIONS.md`.

**Why we use it:** One `git clone`, one `npm install`, and clear separation between frontend and backend code without having to manage two separate Git repositories.

---

## 2. What do npm Workspaces do?

**npm workspaces** let a root `package.json` manage multiple sub-projects (`apps/web` and `apps/api`) together.

In our root `package.json`:
```json
"workspaces": ["apps/*"]
```

What this gives us:
1. Running `npm install` once at the root installs packages for both `apps/api` and `apps/web` into a shared root `node_modules/` and records everything in one `package-lock.json`.
2. Root scripts can run commands inside a specific workspace using `--workspace`:
   - `npm run dev:api` -> runs `dev` inside `@twitter-clone/api`
   - `npm run dev:web` -> runs `dev` inside `@twitter-clone/web`
   - `npm run dev` -> uses `concurrently` to start both at once.

---

## 3. What is Next.js App Router?

**Next.js** is a React framework for building web applications. The **App Router** is Next.js's folder-based routing system inside `apps/web/src/app/`:
- Every folder under `src/app/` maps to a URL path, and `page.tsx` is the UI shown for that URL.
  - `apps/web/src/app/page.tsx` -> renders `http://localhost:3000/`
- `apps/web/src/app/layout.tsx` -> wraps every page with the outer `<html>`, `<body>`, global CSS (`globals.css`), and shared providers (`QueryProvider`).
- By default, files in `src/app/` are **Server Components** (rendered on the server). When a component needs browser hooks like `useState` or `useQuery`, we add `"use client";` at the top of that file (for example, `apps/web/src/components/api-status-card.tsx` and `apps/web/src/providers/query-provider.tsx`).

**Implemented vs. Planned:** Currently only `/` (`page.tsx`) exists. Routes for Sign up, Log in, Home feed, Profiles, Post detail, and Notifications will be added in upcoming tasks.

---

## 4. What does Express do?

**Express** (`express` v5 in `apps/api`) is a minimalist Node.js web framework for building HTTP APIs.

In our backend (`apps/api/src/`), Express handles the request/response pipeline in layers:
1. **CORS (`app.ts`):** Allows `http://localhost:3000` to make requests to `http://localhost:4000`.
2. **JSON parsing (`app.ts`):** `express.json()` parses incoming JSON request bodies.
3. **Routing (`routes/index.ts`, `routes/health.routes.ts`):** Matches URL paths like `GET /health` to handler functions.
4. **Middleware (`middleware/validate.ts`, `middleware/errorHandler.ts`):** Code that runs before or after routes—checking inputs or formatting errors into clean JSON.

---

## 5. Why are Frontend and Backend Separate?

Even though Next.js can run small API routes, we keep `apps/web` and `apps/api` separate because:
1. **Always-on real-time connections:** Upcoming MVP feature F-08 requires **Socket.io** for real-time notifications, which needs a persistent always-on server (Express on Render/Railway) rather than short-lived serverless functions.
2. **Security boundary:** The browser runs `apps/web`, so anyone can inspect its code. Server-only secrets (like future database URLs, `SUPABASE_SERVICE_ROLE_KEY`, or `CLOUDINARY_API_SECRET`) stay strictly on `apps/api` and are never exposed to the browser.
3. **Independent deployment & clear architecture:** `apps/web` can deploy to Vercel while `apps/api` deploys to Render/Railway, communicating over HTTP (`NEXT_PUBLIC_API_BASE_URL`).

---

## 6. What does TypeScript provide?

**TypeScript** adds static types on top of JavaScript so bugs are caught **before** running the code.

Examples in this repo:
- In `apps/web/src/lib/api.ts`, `HealthResponse` defines the exact fields expected from `/health` (`status`, `service`, `environment`, `timestamp`, `uptimeSeconds`). If a component tries to read `health.userCount` by mistake, `npm run typecheck` immediately flags it.
- In `apps/api/src/utils/appError.ts`, `AppError` guarantees every custom error has `statusCode: number` and `code: string`.
- Both `tsconfig.json` files set `"strict": true` and we avoid `any`, forcing every data shape to be explicit and safe.

---

## 7. What does Zod do?

TypeScript checks types **at compile time** (while coding), then disappears when JavaScript runs. **Zod** checks data **at runtime** when untrusted data enters the backend from outside!

We use Zod in two places in `apps/api`:
1. **Startup environment validation (`apps/api/src/config/env.ts`):**
   - `envSchema` checks that `PORT` is a valid number `1..65535` and `CORS_ORIGIN` is non-empty. If someone sets `PORT=abc`, the server refuses to start with a clear message instead of failing weirdly later.
2. **Request validation (`apps/api/src/middleware/validate.ts` + `health.routes.ts`):**
   - `healthQuerySchema = z.object({}).strict()` ensures `GET /health` rejects unexpected query parameters. When tested with `GET /health?unexpected=1`, Zod threw a `ZodError`, and `errorHandler.ts` returned HTTP `400` (`VALIDATION_ERROR`).
   - *(Important Express 5 lesson we observed live: Express 5 makes `req.query` read-only, so `validateRequest` parses `req.query` without overwriting `req.query` directly, saving the parsed result in `res.locals.validatedQuery`.)*

---

## 8. What does TanStack Query do?

**TanStack Query** (`@tanstack/react-query`) manages **server state** on the frontend—data that lives on a backend server and must be fetched over the network.

Without TanStack Query, you would have to manually write `useEffect`, `useState` for `isLoading`, `useState` for `error`, `useState` for `data`, plus retry and caching logic.

In `apps/web/src/components/api-status-card.tsx`:
```tsx
const { data, error, isLoading, isFetching, refetch } = useQuery({
  queryKey: ["api-health"],
  queryFn: fetchApiHealth,
});
```
TanStack Query automatically tracks:
- `isLoading` (first fetch in progress -> shows `"Checking"` badge)
- `data` (fetch succeeded -> shows `"Connected"` badge and server info)
- `error` (network/API failure -> shows `"Unavailable"` alert)
- `refetch()` (triggered when the user clicks the `Re-check` button).

---

## 9. What do Tailwind CSS and shadcn/ui do?

- **Tailwind CSS** (`tailwindcss` v4) lets us style components using utility classes (`flex`, `gap-4`, `rounded-lg`, `p-6`) instead of writing separate `.css` files for every component.
- **Design Tokens (`apps/web/src/styles/globals.css`):** Instead of hardcoding colors like `#0284c7` inside pages, we define CSS variables (`--primary`, `--background`, `--success`, `--destructive`) for both light mode (`:root`) and dark mode (`.dark`) and wire them into Tailwind via `@theme inline`.
- **shadcn/ui (`apps/web/src/components/ui/`):** Rather than installing an opaque third-party UI library you cannot edit, shadcn/ui gives you ownership of clean, accessible primitive components (`button.tsx`, `card.tsx`, `badge.tsx`) built with `class-variance-authority` and our `cn()` helper (`src/lib/utils.ts`).

---

## 10. What is Storybook?

**Storybook** (`apps/web/.storybook/`) is an isolated workshop for building and documenting UI components **outside** the main Next.js app.

Why it matters here:
- You can inspect every visual state of a component in one place without needing the backend running or reproducing tricky error conditions manually.
- For example, `apps/web/src/components/api-status-card.stories.tsx` renders `ApiStatusView` in three separate stories: `Loading`, `Connected`, and `Unavailable`.
- That is why we split `ApiStatusView` (pure UI) from `ApiStatusCard` (data fetching with `useQuery`): the UI stays easy to test and document in Storybook.

---

## 11. What is an API Health Endpoint?

A **health endpoint** (`GET /health`) is a lightweight API route whose only job is to confirm: *"Is the backend process alive, configured, and reachable?"*

In `apps/api`:
- Request hits `GET http://localhost:4000/health`
- `health.service.ts` returns:
  ```json
  {
    "status": "ok",
    "service": "twitter-clone-api",
    "environment": "development",
    "timestamp": "2026-12-01T05:59:04.742Z",
    "uptimeSeconds": 0
  }
  ```
- In Task 01, this proves that our frontend (`localhost:3000`), CORS setup, backend (`localhost:4000`), Zod middleware, and TanStack Query client all work together end-to-end before we add databases or user accounts.

---

## 12. How the Current Application Starts and Communicates

### Startup (`npm run dev`)
1. Root `package.json` runs `concurrently` to start both apps.
2. **Backend (`apps/api`):** `tsx watch src/server.ts` -> loads `src/config/env.ts` (validates `PORT=4000`, `CORS_ORIGIN=http://localhost:3000`) -> calls `createApp()` in `src/app.ts` -> HTTP server listens on `http://localhost:4000`.
3. **Frontend (`apps/web`):** `next dev --webpack --port 3000` -> compiles `src/app/layout.tsx`, `globals.css`, and `src/app/page.tsx` -> serves the app on `http://localhost:3000`.

### Request Communication Flow
```text
[User Browser @ localhost:3000]
   │  loads HomePage -> mounts QueryProvider -> mounts ApiStatusCard
   │
   ▼  fetchApiHealth() reads NEXT_PUBLIC_API_BASE_URL ("http://localhost:4000")
GET http://localhost:4000/health  (Origin: http://localhost:3000)
   │
   ▼
[Express API @ localhost:4000]
   ├─ cors() checks Origin === CORS_ORIGIN ("http://localhost:3000")
   ├─ validateRequest() checks query params with Zod
   └─ getHealthStatus() builds JSON payload
   │
   ▼  HTTP 200 OK + Access-Control-Allow-Origin: http://localhost:3000
[TanStack Query in Browser]
   └─ Updates ApiStatusCard -> displays "Connected", uptime, env, timestamp
```

---

## 13. Implemented Now vs. Planned Next

| Area | Implemented in Task 01 | Planned in Later Tasks |
| --- | --- | --- |
| Frontend | Landing page, `QueryProvider`, `ApiStatusCard`, `Button`/`Card`/`Badge`, Tailwind tokens, Storybook | Auth screens, Home feed, Profile, Post composer, Post detail/replies, Notifications |
| Backend | `env.ts`, `app.ts`, `server.ts`, `validate.ts`, `errorHandler.ts`, `GET /health` | Supabase PostgreSQL client, JWT auth middleware, posts/follows/likes/replies/notifications APIs, Socket.io, Cloudinary |
