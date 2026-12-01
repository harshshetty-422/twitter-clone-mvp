# Task 01 — Code Ownership Report

**Milestone:** Task 01 — Initial Project Scaffolding  
**Repository:** `twitter-clone-mvp`  
**Scope Note:** Only the initial Next.js + Express + TypeScript boilerplate, design-system starter primitives, Storybook setup, TanStack Query setup, Zod validation foundation, central error handling, and `/health` connectivity check are implemented. Database connections (Supabase PostgreSQL), authentication (Supabase Auth), real-time notifications (Socket.io), and image uploads (Cloudinary) are **planned** for later tasks and are **not implemented** yet.

Pre-existing files untouched by Task 01:
- `demo.md` (existing repository file)
- `TWITTER_CLONE_MASTER_PROJECT_BLUEPRINT.md` (existing master blueprint)

---

## 1. Root & Monorepo Configuration

### 1.1 `package.json`
- **Why it exists:** Defines the repository root as an npm workspaces monorepo so both `apps/api` and `apps/web` can be installed and orchestrated from one place.
- **Responsibility:** Declares `"workspaces": ["apps/*"]`, shared root scripts, and the root `concurrently` devDependency.
- **Important imports / dependencies:** `concurrently` (`^9.1.2`) in `devDependencies`.
- **Important configuration & scripts:**
  - `dev`: Runs `npm run dev:api` and `npm run dev:web` simultaneously with labeled console output (`api`, `web`).
  - `dev:api` / `dev:web`: Forwards `dev` to `@twitter-clone/api` or `@twitter-clone/web`.
  - `build`: Runs backend `tsc` build then frontend `next build --webpack`.
  - `typecheck`: Runs `tsc --noEmit` in both workspaces.
  - `lint`: Runs ESLint in `@twitter-clone/web`.
  - `storybook` / `build-storybook`: Forwards Storybook commands to `@twitter-clone/web`.
- **Parameters & return values:** N/A (JSON manifest; npm scripts exit `0` on success or non-zero on failure).
- **Communicates with:** `apps/api/package.json` and `apps/web/package.json`.
- **Execution flow:** When you run `npm run <script>` at the root, npm resolves workspace names and runs each workspace's matching script.
- **If removed or changed:** Removing `"workspaces"` or root scripts breaks single-command `npm install`, `npm run dev`, `npm run build`, and `npm run typecheck`; you would have to `cd` into each app manually.

### 1.2 `package-lock.json`
- **Why it exists:** Generated automatically by `npm install` to lock exact resolved package versions across both workspaces.
- **Responsibility:** Guarantees deterministic dependency installs across machines and deployments.
- **Important configuration:** Records resolved versions and integrity hashes for all 560+ installed packages across root, `apps/api`, and `apps/web`.
- **Communicates with:** `package.json`, `apps/api/package.json`, `apps/web/package.json`.
- **If removed or changed:** Deleting it can cause different dependency minor/patch versions to install on another machine or CI server.

### 1.3 `.gitignore`
- **Why it exists:** Protects secrets and prevents generated build artifacts or `node_modules` from being committed to Git.
- **Responsibility:** Tells Git to ignore `node_modules/`, `.env`, `.env.local`, `.env.*.local`, `dist/`, `build/`, `.next/`, `out/`, `storybook-static/`, `*.tsbuildinfo`, logs, coverage, and OS temp files.
- **Communicates with:** Git CLI.
- **If removed or changed:** Sensitive `.env` files or thousands of generated files could accidentally be staged and pushed to GitHub.

### 1.4 `.env.example`
- **Why it exists:** Documents every environment variable the frontend and backend expect, using safe placeholder values only.
- **Responsibility:** Separates browser-safe `NEXT_PUBLIC_*` variables (`NEXT_PUBLIC_API_BASE_URL`) from server-only backend configuration (`NODE_ENV`, `PORT`, `CORS_ORIGIN`), plus commented placeholders for upcoming services (Supabase, Socket.io, Cloudinary).
- **Communicates with:** Read by developers when creating a local `.env` file; mirrors keys read in `apps/api/src/config/env.ts` and `apps/web/src/lib/api.ts`.
- **If removed or changed:** Developers cloning the repository would not know which environment variables are required or which ones must never be exposed to the browser.

### 1.5 `README.md`
- **Why it exists:** Provides repository entry documentation and local run instructions.
- **Responsibility:** Explains the current architecture diagram, repository structure, environment setup, and available npm scripts.
- **Communicates with:** References `apps/api`, `apps/web`, `.env.example`, and `package.json`.
- **If removed or changed:** Another developer could not quickly understand how to install, configure, and run the project.

### 1.6 `DECISIONS.md`
- **Why it exists:** Required deliverable recording engineering choices, rejected alternatives, and trade-offs.
- **Responsibility:** Documents Task 01 decisions (npm workspaces monorepo, Zod + `AppError` backend foundation, Tailwind CSS v4 tokens + shadcn/ui + Storybook).
- **If removed or changed:** Technical decision rationale would be lost before later architecture reviews.

---

## 2. Backend (`apps/api`)

### 2.1 `apps/api/package.json`
- **Why it exists:** Defines the `@twitter-clone/api` workspace package, ES module mode, dependencies, and scripts.
- **Responsibility:** Sets `"type": "module"` and scripts (`dev`, `build`, `start`, `typecheck`).
- **Important dependencies:**
  - Runtime: `express` (`^5.3.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`), `zod` (`^4.6.7`).
  - Dev: `tsx` (`^4.23.15`), `typescript` (`^5.8.3`), `@types/express`, `@types/cors`, `@types/node`.
- **Communicates with:** Root `package.json` and `apps/api/tsconfig.json`.
- **Execution flow:** `dev` runs `tsx watch src/server.ts`; `build` runs `tsc -p tsconfig.json`; `start` runs `node dist/server.js`.
- **If removed or changed:** The backend workspace cannot install dependencies, compile, or start.

### 2.2 `apps/api/tsconfig.json`
- **Why it exists:** Configures how TypeScript type-checks and compiles `apps/api/src` into `apps/api/dist`.
- **Responsibility:** Enables `"strict": true`, `"noImplicitAny": true`, `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"rootDir": "src"`, `"outDir": "dist"`.
- **Communicates with:** `apps/api/package.json` (`build` and `typecheck` scripts) and all `.ts` files in `apps/api/src`.
- **If removed or changed:** `tsc` fails to emit compiled JavaScript or drops strict type safety.

### 2.3 `apps/api/src/config/env.ts`
- **Why it exists:** Loads environment variables and validates them at startup so misconfiguration fails fast before the server handles requests.
- **Responsibility:** Loads `.env` from the monorepo root (`../../.env`) or `apps/api/.env`, parses `process.env` with Zod, and exports a strictly typed `env` object.
- **Important imports:** `node:path`, `dotenv`, `zod` (`z`).
- **Important configuration & types:**
  - `envSchema`: Validates `NODE_ENV` (`"development" | "test" | "production"`, default `"development"`), `PORT` (coerced integer `1..65535`, default `4000`), and `CORS_ORIGIN` (non-empty string, default `"http://localhost:3000"`).
  - `env`: Validated `parsedEnv.data` object.
  - `Env`: Inferred TypeScript type (`z.infer<typeof envSchema>`).
- **Parameters & return values:** Executes on module load; throws an `Error` if `envSchema.safeParse(process.env)` fails, otherwise exports `env`.
- **Communicates with:** Imported by `app.ts`, `server.ts`, `errorHandler.ts`, and `health.service.ts`.
- **Execution flow:** First module evaluated when the server starts -> loads `.env` -> validates `process.env` -> provides typed values to the rest of the backend.
- **If removed or changed:** Other backend modules could not read `PORT`, `CORS_ORIGIN`, or `NODE_ENV` safely.

### 2.4 `apps/api/src/utils/appError.ts`
- **Why it exists:** Standardizes expected application errors with HTTP status codes and machine-readable error codes.
- **Responsibility:** Provides the `AppError` class used by middleware and routes.
- **Important classes & methods:**
  - `AppError extends Error`: Properties `statusCode: number`, `code: string`, `details?: unknown`.
  - `constructor(message: string, statusCode = 500, code = "INTERNAL_ERROR", details?: unknown)`: Calls `super(message)` and preserves prototype chain via `Object.setPrototypeOf`.
- **Parameters & return values:** Constructed with error metadata; returns an `AppError` instance recognized by `instanceof AppError`.
- **Communicates with:** Instantiated by `errorHandler.ts` (`notFoundHandler`) and inspected by `errorHandler.ts` (`errorHandler`).
- **Execution flow:** Thrown or passed to `next(new AppError(...))` -> caught by `errorHandler` -> serialized to JSON response.
- **If removed or changed:** Routes and middleware would lose structured HTTP status codes and error codes.

### 2.5 `apps/api/src/middleware/validate.ts`
- **Why it exists:** Enforces the project rule that every API endpoint validates untrusted input at the boundary using Zod.
- **Responsibility:** Exports a reusable Express middleware factory `validateRequest` for `body`, `query`, and `params`.
- **Important imports:** `NextFunction`, `Request`, `Response` from `express`; `ZodTypeAny` from `zod`.
- **Important functions & types:**
  - `ValidationSchemas` interface: `{ body?: ZodTypeAny; query?: ZodTypeAny; params?: ZodTypeAny }`.
  - `validateRequest(schemas: ValidationSchemas)`: Returns an Express middleware `(req: Request, res: Response, next: NextFunction) => void`.
- **Parameters & return values:**
  - Accepts `schemas` containing optional Zod schemas.
  - Validates `req.body` (assigning the parsed result back to `req.body`), validates `req.query` (storing parsed output on `res.locals.validatedQuery` because Express 5 makes `req.query` a read-only getter), and validates `req.params` (storing parsed output on `res.locals.validatedParams`).
  - Calls `next()` on success, or `next(error)` (forwarding `ZodError`) on failure.
- **Communicates with:** Used by `health.routes.ts`; errors flow to `errorHandler.ts`.
- **Execution flow:** Runs on a route before the route handler -> validates request inputs -> passes control forward or triggers `errorHandler`.
- **If removed or changed:** Invalid query/body/params inputs would reach handlers without schema validation.

### 2.6 `apps/api/src/middleware/errorHandler.ts`
- **Why it exists:** Centralizes 404 handling and error formatting so responses are consistent and internal details are never leaked in production.
- **Responsibility:** Converts unmatched routes, `ZodError`, `AppError`, and unexpected errors into JSON error responses.
- **Important imports:** `NextFunction`, `Request`, `Response` from `express`; `ZodError` from `zod`; `env` from `../config/env.js`; `AppError` from `../utils/appError.js`.
- **Important functions:**
  - `notFoundHandler(req, _res, next): void`: Forwards a `404` `AppError` (`ROUTE_NOT_FOUND`) for any unmatched route.
  - `errorHandler(err, _req, res, _next): void`:
    - `ZodError` -> `400` `{ success: false, error: { code: "VALIDATION_ERROR", message, details } }`
    - `AppError` -> `err.statusCode` `{ success: false, error: { code: err.code, message, details? } }`
    - Unknown error -> `500` `{ success: false, error: { code: "INTERNAL_SERVER_ERROR", message } }` (hiding raw error message when `env.NODE_ENV === "production"`).
- **Communicates with:** Registered at the end of middleware chain in `app.ts`.
- **Execution flow:** Any `next(err)` or unmatched route lands here -> inspects error type -> writes JSON HTTP status and body.
- **If removed or changed:** Errors would fall back to Express's default HTML error handler and leak stack traces in development or inconsistent shapes to clients.

### 2.7 `apps/api/src/services/health.service.ts`
- **Why it exists:** Separates service logic from HTTP route wiring, establishing the service layer pattern for future features.
- **Responsibility:** Produces the current API health status object.
- **Important imports:** `env` from `../config/env.js`.
- **Important functions & types:**
  - `HealthStatus` interface: `{ status: "ok"; service: string; environment: string; timestamp: string; uptimeSeconds: number }`.
  - `getHealthStatus(): HealthStatus`: Takes no parameters and returns the current status snapshot using `env.NODE_ENV`, `new Date().toISOString()`, and `Math.floor(process.uptime())`.
- **Communicates with:** Called by `health.routes.ts`; reads `env.ts`.
- **If removed or changed:** `health.routes.ts` would break unless it constructs the health payload directly.

### 2.8 `apps/api/src/routes/health.routes.ts`
- **Why it exists:** Defines the HTTP route for checking whether the API server is alive.
- **Responsibility:** Handles `GET /` (mounted at `/health`) with strict empty-query validation.
- **Important imports:** `Router`, `Request`, `Response` from `express`; `z` from `zod`; `validateRequest`; `getHealthStatus`.
- **Important configuration & handlers:**
  - `healthQuerySchema = z.object({}).strict()`: Rejects unexpected query parameters (verified to return `400 VALIDATION_ERROR`).
  - `healthRouter.get("/", validateRequest({ query: healthQuerySchema }), (_req, res) => ...)`: Calls `getHealthStatus()` and sends `200` JSON.
- **Communicates with:** Mounted by `routes/index.ts`; calls `validateRequest` and `getHealthStatus`.
- **If removed or changed:** `GET /health` would return `404` and frontend health checks would fail.

### 2.9 `apps/api/src/routes/index.ts`
- **Why it exists:** Provides one central router to mount all domain route modules as the API grows.
- **Responsibility:** Creates `apiRouter` and mounts `healthRouter` at `/health`.
- **Important imports:** `Router` from `express`; `healthRouter` from `./health.routes.js`.
- **Communicates with:** Imported by `app.ts`; mounts `health.routes.ts`.
- **If removed or changed:** `app.ts` would have no routes attached.

### 2.10 `apps/api/src/app.ts`
- **Why it exists:** Separates Express application setup (middleware, CORS, routes, error handling) from starting the network listener (`server.ts`), making the app testable in isolation.
- **Responsibility:** Builds and exports `createApp(): Express`.
- **Important imports:** `cors`, `express`, `env`, `errorHandler`, `notFoundHandler`, `apiRouter`.
- **Important functions:**
  - `createApp(): Express`: Takes no parameters, creates an Express instance, parses comma-separated `env.CORS_ORIGIN` into `allowedOrigins`, enables `cors({ origin: allowedOrigins, credentials: true })`, registers `express.json({ limit: "1mb" })`, mounts `apiRouter` at `"/"`, and registers `notFoundHandler` followed by `errorHandler`. Returns the configured `Express` instance.
- **Communicates with:** Called by `server.ts`; wires `env.ts`, `routes/index.ts`, and `errorHandler.ts`.
- **If removed or changed:** The backend would have no HTTP middleware, CORS policy, JSON parsing, or route wiring.

### 2.11 `apps/api/src/server.ts`
- **Why it exists:** Serves as the executable entry point that binds a TCP port and listens for HTTP connections.
- **Responsibility:** Creates the HTTP server from `createApp()`, listens on `env.PORT`, logs startup info, and handles `SIGINT`/`SIGTERM` graceful shutdown.
- **Important imports:** `node:http`, `createApp` from `./app.js`, `env` from `./config/env.js`.
- **Important functions:** `shutdown(signal: string): void` closes the HTTP server cleanly and exits with code `0`.
- **Communicates with:** Imports `app.ts` and `config/env.ts`; executed by `tsx watch src/server.ts` (`dev`) or `node dist/server.js` (`start`).
- **If removed or changed:** The Express app would never start listening on a port.

---

## 3. Frontend (`apps/web`)

### 3.1 `apps/web/package.json`
- **Why it exists:** Configures the `@twitter-clone/web` workspace package, scripts, and frontend dependencies.
- **Responsibility:** Defines `dev` (`next dev --webpack --port 3000`), `build` (`next build --webpack`), `start` (`next start --port 3000`), `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `storybook`, and `build-storybook`.
- **Important dependencies:** `next`, `react`, `react-dom`, `@tanstack/react-query`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, plus `tailwindcss`, `@tailwindcss/postcss`, `storybook`, `@storybook/nextjs-vite`, `eslint`, `eslint-config-next`, `typescript`.
- **Communicates with:** Root `package.json` and all frontend configuration files.
- **If removed or changed:** Next.js, Tailwind CSS, ESLint, and Storybook commands cannot run.

### 3.2 `apps/web/tsconfig.json`
- **Why it exists:** Configures TypeScript for Next.js App Router and path aliases.
- **Responsibility:** Enables `"strict": true`, `"noEmit": true`, `"jsx": "react-jsx"`, Next.js TypeScript plugin, and `"@/*": ["./src/*"]`.
- **If removed or changed:** `@/` imports across `apps/web/src` would fail to resolve.

### 3.3 `apps/web/next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `components.json`
- **`apps/web/next.config.ts`:**
  - *Why/Responsibility:* Minimal Next.js config exporting `nextConfig` with `reactStrictMode: true`.
  - *If removed:* Next.js falls back to defaults without React Strict Mode explicitly configured.
- **`apps/web/postcss.config.mjs`:**
  - *Why/Responsibility:* Registers `@tailwindcss/postcss` so Tailwind CSS v4 processes `globals.css`.
  - *If removed:* Tailwind utility classes and `@import "tailwindcss"` would not compile.
- **`apps/web/eslint.config.mjs`:**
  - *Why/Responsibility:* Uses ESLint flat config extending `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
  - *If removed:* `npm run lint` would fail to find ESLint configuration.
- **`apps/web/components.json`:**
  - *Why/Responsibility:* shadcn/ui CLI configuration (`style: "new-york"`, `rsc: true`, `tsx: true`, `css: "src/styles/globals.css"`, `iconLibrary: "lucide"`, path aliases).
  - *If removed:* Adding future shadcn/ui components via CLI would require re-initializing configuration.

### 3.4 `apps/web/next-env.d.ts` & `apps/web/tsconfig.tsbuildinfo`
- **Why they exist:** Auto-generated by Next.js / TypeScript during `next build` and `tsc` (`next-env.d.ts` provides Next.js ambient types; `tsconfig.tsbuildinfo` caches incremental TypeScript build info and is gitignored).
- **Responsibility:** Build/typecheck support only; neither contains custom application code.

### 3.5 `apps/web/src/styles/globals.css`
- **Why it exists:** Defines the central design-system tokens so components share consistent colors and radii instead of one-off hardcoded hex values.
- **Responsibility:** Imports Tailwind CSS v4 (`@import "tailwindcss";`), declares CSS custom properties in `:root` (light mode) and `.dark` (dark mode), maps them into Tailwind theme variables via `@theme inline`, and sets base `body` styling.
- **Communicates with:** Imported by `src/app/layout.tsx` and `.storybook/preview.ts`.
- **If removed or changed:** All themed classes (`bg-background`, `text-foreground`, `bg-primary`, `bg-success`, `text-destructive`, etc.) lose their styling.

### 3.6 `apps/web/src/lib/utils.ts`
- **Why it exists:** Provides the standard `cn` class-name merging utility used by shadcn/ui components.
- **Important imports:** `clsx` (`clsx`, `ClassValue`), `tailwind-merge` (`twMerge`).
- **Important functions:** `cn(...inputs: ClassValue[]): string` combines conditional classes and resolves conflicting Tailwind utilities (returning a single `string`).
- **Communicates with:** Imported by `button.tsx`, `card.tsx`, `badge.tsx`.
- **If removed or changed:** UI primitive components would fail to compile.

### 3.7 `apps/web/src/lib/api.ts`
- **Why it exists:** Centralizes backend API URL resolution, typed HTTP requests, and client-side API error handling.
- **Responsibility:** Exposes `getApiBaseUrl()`, `fetchApiHealth()`, `ApiRequestError`, and `HealthResponse`.
- **Important functions & types:**
  - `HealthResponse`: TypeScript interface matching backend `HealthStatus` (`status: "ok"`, `service`, `environment`, `timestamp`, `uptimeSeconds`).
  - `ApiRequestError extends Error`: Stores optional HTTP `status?: number`.
  - `getApiBaseUrl(): string`: Reads `process.env.NEXT_PUBLIC_API_BASE_URL?.trim()`, falls back to `"http://localhost:4000"`, and strips trailing slashes.
  - `fetchApiHealth(): Promise<HealthResponse>`: Sends `GET ${getApiBaseUrl()}/health` with `Accept: application/json` and `cache: "no-store"`. Throws `ApiRequestError` on network failure, non-2xx HTTP status, or unexpected JSON payload; returns typed `HealthResponse` on success.
- **Communicates with:** Called by `ApiStatusCard` (`api-status-card.tsx`); makes HTTP requests to Express `GET /health`.
- **If removed or changed:** The frontend could not locate or query the Express backend.

### 3.8 `apps/web/src/providers/query-provider.tsx`
- **Why it exists:** Provides a React Context (`QueryClientProvider`) so any client component can use TanStack Query hooks (`useQuery`, `useMutation`).
- **Responsibility:** Creates one `QueryClient` per browser session via `useState` with default options (`retry: 1`, `refetchOnWindowFocus: false`, `staleTime: 30 * 1000`).
- **Important imports:** `QueryClient`, `QueryClientProvider` from `@tanstack/react-query`; `useState`, `ReactNode` from `react`.
- **Important components:** `QueryProvider({ children }: { children: ReactNode })` returns `<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>`.
- **Communicates with:** Rendered in `src/app/layout.tsx`; consumed by `ApiStatusCard`.
- **If removed or changed:** `useQuery` inside `ApiStatusCard` throws a runtime error (`No QueryClient set`).

### 3.9 `apps/web/src/components/ui/button.tsx`
- **Why it exists:** Reusable, accessible Button primitive styled with project design tokens.
- **Important imports:** `React`, `cva` and `VariantProps` from `class-variance-authority`, `cn` from `@/lib/utils`.
- **Important exports:** `Button` (forwarded-ref `<button>` defaulting to `type="button"`), `buttonVariants`, `ButtonProps`.
- **Parameters & return values:** Accepts `variant` (`default | secondary | outline | ghost | destructive`), `size` (`default | sm | lg | icon`), plus standard button attributes; renders a styled `<button>`.
- **Communicates with:** Used in `api-status-card.tsx` and documented in `button.stories.tsx`.
- **If removed or changed:** Components using `<Button>` (including `ApiStatusView`'s `Re-check` button) would break.

### 3.10 `apps/web/src/components/ui/card.tsx`
- **Why it exists:** Reusable surface container primitive for grouping related content cleanly.
- **Important exports:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` (all typed with `React.HTMLAttributes<HTMLDivElement | HTMLHeadingElement | HTMLParagraphElement>`).
- **Communicates with:** Used in `api-status-card.tsx` and `src/app/page.tsx`.
- **If removed or changed:** The connectivity card and milestone overview cards on `HomePage` would fail to render.

### 3.11 `apps/web/src/components/ui/badge.tsx`
- **Why it exists:** Reusable status pill primitive supporting semantic colors (`success`, `destructive`, etc.).
- **Important imports:** `React`, `cva` / `VariantProps`, `cn`.
- **Important exports:** `Badge`, `badgeVariants`, `BadgeProps` (`variant`: `default | secondary | success | destructive | outline`).
- **Communicates with:** Used in `api-status-card.tsx` (status indicator) and `src/app/page.tsx` (`MVP Scaffolding • In Development`).
- **If removed or changed:** Status badges in `ApiStatusView` and `HomePage` would break.

### 3.12 `apps/web/src/components/api-status-card.tsx`
- **Why it exists:** Connects the landing page to the backend health-check endpoint using TanStack Query and displays loading, success, and error states.
- **Responsibility:** Separates pure UI (`ApiStatusView`) from data fetching (`ApiStatusCard`).
- **Important imports:** `useQuery` (`@tanstack/react-query`), `lucide-react` icons, `Badge`, `Button`, `Card*` primitives, `fetchApiHealth`, `getApiBaseUrl`, `HealthResponse`.
- **Important components & props:**
  - `ApiStatusView(props: ApiStatusViewProps)`: Pure presentational component taking `status` (`"loading" | "success" | "error"`), `apiUrl`, optional `health`, optional `errorMessage`, `isFetching`, and `onRetry`. Renders `Checking` / `Connected` / `Unavailable` badge, health details (`service`, `environment`, `uptimeSeconds`, `timestamp`), error alert, and `Re-check` button.
  - `ApiStatusCard()`: Takes no props; computes `apiUrl = getApiBaseUrl()`, runs `useQuery({ queryKey: ["api-health"], queryFn: fetchApiHealth })`, maps query state to `ApiStatusView`, and passes `() => { void refetch(); }` as `onRetry`.
- **Communicates with:** `src/lib/api.ts`, `src/providers/query-provider.tsx`, `src/app/page.tsx`, and `api-status-card.stories.tsx`.
- **If removed or changed:** The home page would no longer show live backend connectivity status.

### 3.13 `apps/web/src/components/ui/button.stories.tsx` & `apps/web/src/components/api-status-card.stories.tsx`
- **Why they exist:** Document UI primitives and system states in Storybook.
- **Responsibility:**
  - `button.stories.tsx`: Exports `Default`, `Secondary`, `Outline`, `Ghost`, `Destructive`, and `Disabled` stories for `Button`.
  - `api-status-card.stories.tsx`: Exports `Loading`, `Connected`, and `Unavailable` stories for `ApiStatusView` using deterministic mock props (no network calls required).
- **Important imports:** `Meta`, `StoryObj` from `@storybook/nextjs-vite`.
- **If removed or changed:** Those components would disappear from Storybook documentation.

### 3.14 `apps/web/.storybook/main.ts` & `apps/web/.storybook/preview.ts`
- **Why they exist:** Configure Storybook for Next.js + Vite and ensure Tailwind CSS design tokens load inside Storybook previews.
- **Responsibility:** `main.ts` sets `stories: ["../src/**/*.stories.@(ts|tsx)"]` and `framework: "@storybook/nextjs-vite"`; `preview.ts` imports `../src/styles/globals.css`.
- **If removed or changed:** Storybook would either fail to build or render unstyled components without Tailwind CSS tokens.

### 3.15 `apps/web/src/app/layout.tsx`
- **Why it exists:** Required Next.js App Router root layout wrapping every page in `<html>`, `<body>`, global CSS, metadata, and `QueryProvider`.
- **Important exports:** `metadata` (`title`, `description`) and `RootLayout({ children }: { children: ReactNode })`.
- **Communicates with:** Wraps `src/app/page.tsx`; loads `src/styles/globals.css` and `src/providers/query-provider.tsx`.
- **If removed or changed:** Next.js App Router cannot render any route.

### 3.16 `apps/web/src/app/page.tsx`
- **Why it exists:** Serves the `/` landing page introducing the application and verifying live frontend-to-backend connectivity.
- **Responsibility:** Server Component defining `mvpMilestones` (Frontend Foundation, Backend API Foundation, Upcoming Integrations) and rendering a responsive layout with `<ApiStatusCard />` and three summary `<Card>` blocks.
- **Important imports:** `Layers`, `Server`, `ShieldCheck` (`lucide-react`), `ApiStatusCard`, `Badge`, `Card*`.
- **Important functions:** `HomePage()` returns JSX for the responsive landing page.
- **If removed or changed:** Visiting `http://localhost:3000/` would return a 404.

---

## 4. End-to-End Health Check Execution Flow

```text
Browser opens http://localhost:3000
  │
  ▼
Next.js RootLayout (apps/web/src/app/layout.tsx)
  └─ Wraps app in QueryProvider (QueryClientProvider) + loads globals.css
       │
       ▼
HomePage (apps/web/src/app/page.tsx)
  └─ Renders ApiStatusCard (apps/web/src/components/api-status-card.tsx)
       │
       ├─ Initial state: status = "loading" ("Checking" badge + spinner)
       │
       ▼
useQuery(["api-health"], fetchApiHealth) in apps/web/src/lib/api.ts
  └─ Sends HTTP GET to ${NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000"}/health
       │
       ▼
Express Server (apps/api/src/server.ts -> apps/api/src/app.ts)
  ├─ 1. cors() validates Origin: http://localhost:3000 against env.CORS_ORIGIN
  ├─ 2. apiRouter (routes/index.ts) routes /health -> healthRouter
  ├─ 3. validateRequest({ query: healthQuerySchema }) checks query params with Zod
  └─ 4. healthRouter calls getHealthStatus() (services/health.service.ts)
       │
       ├── Success -> HTTP 200 JSON { status: "ok", service, environment, timestamp, uptimeSeconds }
       └── Error   -> errorHandler (middleware/errorHandler.ts) -> HTTP 400 / 404 / 500 JSON
       │
       ▼
fetchApiHealth() validates response.ok and status === "ok"
  │
  ▼
TanStack Query caches response & updates ApiStatusCard -> ApiStatusView
  ├─ Success -> "Connected" badge + service/env/uptime/timestamp details
  └─ Failure -> "Unavailable" badge + error message + "Re-check" button
```
