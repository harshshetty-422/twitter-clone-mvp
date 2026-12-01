# Task 01 — Test & Verification Results

**Date:** December 1, 2026  
**Milestone:** Task 01 — Initial Project Scaffolding  
**Environment:** Windows, Node.js `v26.13.1`, npm `11.20.0`, Git `2.56.1.windows.1`

---

## 1. Summary Table

| Check | Scope | Status | Notes |
| --- | --- | --- | --- |
| Dependency installation (`npm install`) | Root + `apps/api` + `apps/web` | **Passed** | Exit code `0`; 560 packages added |
| TypeScript check (`npm run typecheck`) | `apps/api` + `apps/web` | **Passed** | Exit code `0`; no `any` or type errors |
| ESLint (`npm run lint`) | `apps/web` | **Passed** | Exit code `0`; `eslint-config-next` |
| Backend build (`tsc -p tsconfig.json`) | `apps/api` | **Passed** | Exit code `0`; emitted `apps/api/dist/` |
| Frontend build (`next build --webpack`) | `apps/web` | **Passed** | Exit code `0`; Turbopack hit Windows/Node 26 issue, fixed with `--webpack` |
| Storybook build (`npm run build-storybook`) | `apps/web` | **Passed** | Exit code `0`; emitted `apps/web/storybook-static/` |
| Live API `GET /health` | `apps/api` on `:4000` | **Passed** | `200 OK` JSON health payload |
| Live API CORS header check | `apps/api` with `Origin: http://localhost:3000` | **Passed** | `Access-Control-Allow-Origin: http://localhost:3000` |
| Live API Zod validation check | `GET /health?unexpected=1` | **Passed** | `400 Bad Request` (`VALIDATION_ERROR`) |
| Live API 404 error handler check | `GET /does-not-exist` | **Passed** | `404 Not Found` (`ROUTE_NOT_FOUND`) |
| Live Frontend `GET /` SSR check | `apps/web` on `:3000` | **Passed** | `200 OK`; HTML contains title and `Backend API Connectivity` |
| Interactive browser UI click / Storybook dev server | Browser DOM & `:6006` | **Not run** | Verified via builds and HTTP checks, not clicked in a live browser |

---

## 2. Detailed Verification Outputs

### 2.1 Dependency Installation
- **Command:** `npm install`
- **Outcome:** Exited with code `0`.
- **Observed Output:**
```text
added 560 packages, and audited 569 packages in 2m
```
- **Warnings observed:**
  - `npm warn deprecated tsconfck@3.1.6: unmaintained`
  - `npm warn deprecated eslint@9.39.5: This version is no longer supported.`
  - `npm warn install-scripts 1 package has install scripts not yet covered by allowScripts: esbuild@0.28.2 (postinstall: node install.js)` (did not prevent Vite/Storybook from building).

### 2.2 TypeScript Compilation
- **Command:** `npm run typecheck` (runs `tsc -p tsconfig.json --noEmit` in `@twitter-clone/api` and `tsc --noEmit` in `@twitter-clone/web`)
- **Outcome:** Exited with code `0` after the final code edit.
- **Observed Output:**
```text
> @twitter-clone/api@0.1.0 typecheck
> tsc -p tsconfig.json --noEmit

> @twitter-clone/web@0.1.0 typecheck
> tsc --noEmit
```

### 2.3 ESLint Check
- **Command:** `npm run lint` (runs `eslint .` in `@twitter-clone/web`)
- **Outcome:** Exited with code `0`.
- **Observed Output:**
```text
> @twitter-clone/web@0.1.0 lint
> eslint .
```

### 2.4 Backend & Frontend Production Builds
- **Initial Turbopack Issue Observed:** Running `next build` (Next.js `16.4.6` default Turbopack) failed during CSS processing on Windows + Node `v26.13.1`:
```text
Error [TurbopackInternalError]: Failed to write app endpoint /page
Caused by:
- [project]/apps/web/src/styles/globals.css [app-client] (css)
- creating new process
- node process exited before we could connect to it with exit code: 0
```
- **Resolution:** Updated `apps/web/package.json` scripts `"dev"` and `"build"` to pass `--webpack` (`next dev --webpack --port 3000` and `next build --webpack`).
- **Command Re-run:** `npm run build`
- **Outcome:** Exited with code `0`.
- **Observed Output:**
```text
> @twitter-clone/api@0.1.0 build
> tsc -p tsconfig.json

> @twitter-clone/web@0.1.0 build
> next build --webpack

▲ Next.js 16.4.6 (webpack)
✓ Running next.config.ts took 94ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.1s
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 4 workers ...
  Generating static pages using 4 workers (0/3) ...
✓ Generating static pages using 4 workers (3/3) in 1496ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
└ ○ /_not-found

○  (Static)  prerendered as static content
```

### 2.5 Storybook Static Build
- **Command:** `npm run build-storybook` (`storybook build -o storybook-static` in `@twitter-clone/web`)
- **Outcome:** Exited with code `0`.
- **Observed Output:**
```text
T  Building storybook v10.6.9
|  Vite vite v8.4.0 building client environment for production...
✓ 2386 modules transformed.
|  Vite ✓ built in 3.73s
—  Storybook build completed successfully
```
- **Warnings observed:**
  - `Unable to save global settings file to C:\Users\Harshavardhan\.storybook\settings.json (EPERM)` in sandboxed run (did not block build).
  - Standard Vite bundler notice about `"use client"` directives in client packages and chunk size `> 500 kB` in `storybook-static`.

### 2.6 Live Server & Connectivity Verification
- **Bug Caught & Fixed During Testing:** On the first live test run of `apps/api`, `GET /health` threw:
  `TypeError: Cannot set property query of #<IncomingMessage> which has only a getter` in `apps/api/src/middleware/validate.ts` because Express 5 defines `req.query` as a getter-only property.
  - **Fix:** Updated `apps/api/src/middleware/validate.ts` to validate `req.query` and `req.params` without reassigning `req.query` (storing validated values in `res.locals.validatedQuery` / `res.locals.validatedParams`), then re-ran `npm run typecheck` and `npm run build --workspace=@twitter-clone/api`.
- **Re-test Starting Both Servers (`@twitter-clone/api` on `:4000` and `@twitter-clone/web` on `:3000`):**
- **Observed Output:**
```text
[api] [twitter-clone-api] listening on http://localhost:4000 (development)
CHECK_HEALTH_STATUS: 200 {"status":"ok","service":"twitter-clone-api","environment":"development","timestamp":"2026-12-01T05:59:04.742Z","uptimeSeconds":0}
CHECK_CORS_HEADER: 200 http://localhost:3000
CHECK_ZOD_400: 400 {"success":false,"error":{"code":"VALIDATION_ERROR","message":"Request validation failed.","details":{}}}
CHECK_404: 404 {"success":false,"error":{"code":"ROUTE_NOT_FOUND","message":"Route not found: GET /does-not-exist"}}
[web] ▲ Next.js 16.4.6
[web] - Local:         http://localhost:3000
[web] ✓ Ready in 535ms
CHECK_WEB_HOME: 200 hasTitle= true hasConnectivityCard= true
```

---

## 3. Unverified / Manual Checks Remaining

1. **Interactive Browser Verification (`http://localhost:3000`):** Client-side React hydration of `ApiStatusCard` (`Checking` -> `Connected` transition and clicking `Re-check` with the API stopped/started) was verified at the network/CORS and Next.js build level, not by opening Chrome manually.
2. **Interactive Storybook Dev Server (`npm run storybook`):** Static Storybook compiled cleanly via `build-storybook`, while running the interactive dev server on `http://localhost:6006` in a browser was not separately launched.
