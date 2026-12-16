# HEIREIS.md

This file guides HeireisChat when working with code in this repository.

## Project Overview

A full-stack blog platform ("**Signal & Ledger**", rebranded from InkWell per the design mockups in `frontend/assets/designs/`) as **two independent projects** side by side (not a pnpm workspace):

- **`backend/`** — Express 5 + TypeScript REST API backed by TiDB (MySQL-compatible) via **Prisma 7 with a driver adapter** (`@prisma/adapter-mariadb`). ESM (`"type": "module"`). Auth via **Better Auth** (email/password, cookie sessions).
- **`frontend/`** — **Next.js 16** (App Router, `src/` dir, Cache Components enabled) with **TailwindCSS v4**, **Framer Motion**, **Zustand**, **Axios**, **TanStack Query v5**, **Zod**, and the **Better Auth React client**.

## Commands

Each package is installed and run independently (`cd <package> && pnpm …`):

- `cd backend && pnpm dev` — API with hot reload on **port 3002** (`tsx watch src/server.ts`)
- `cd frontend && pnpm dev` — Next.js on **port 3001**
- `cd backend && pnpm exec prisma generate` — regenerate client into `backend/generated/prisma`
- `cd backend && pnpm exec prisma migrate dev` — migrations (config in `backend/prisma7.config.ts`)
- Type-check: `pnpm exec tsc --noEmit` in each package
- `cd frontend && pnpm build` — production build (must pass; dynamic `[id]` routes need `export const instant = false` in the server page wrapper)
- `backend/pnpm-workspace.yaml` exists only to allow build scripts (`allowBuilds` for prisma/esbuild) — it defines **no workspace packages**
- There is **no test suite**. Don't claim tests pass.
- **Prisma 7 migrations are non-interactive here**: `prisma migrate dev` fails (no TTY). Workflow: `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` → save SQL into `prisma/migrations/<timestamp>_<name>/migration.sql` → `prisma migrate deploy`.
- **Next 16 Cache Components gotcha**: `new Date()` during render in a Client Component breaks prerendering (`/_not-found` build error). Compute dates in `useEffect` (see `footer.tsx`, home hero pill).

**Note:** port 3000 is occupied by another app on this machine ("Lightning Bot"); backend uses **3002**, frontend **3001**.

## Architecture

### Backend (`backend/`)

Request flow: `src/server.ts` → route → controller → service → Prisma.

- **`src/server.ts`** — Express app. Order matters: CORS → Better Auth handler (`app.all("/api/auth/{*any}", toNodeHandler(auth))` — **before** `express.json()`) → json → routes → 404 → `errorHandler` (last).
- **`lib/auth.ts`** — Better Auth server config (Prisma adapter, mysql provider, email/password, `role` additional field, cookie cache, `trustedOrigins` = FRONTEND_URL).
- **`lib/prisma.ts`** — singleton PrismaClient with `PrismaMariaDb` adapter parsed from `DATABASE_URL`. Import from here only.
- **`src/middleware/auth.middleware.ts`** — `requireAuth` (401 if no session, sets `req.user`), `optionalAuth` (sets `req.user` when session exists, never rejects — used on `GET /api/blogs/:id` for `likedByMe`), `requireAdmin`.
- **`src/modules/<feature>/`** — feature-first modules (`blog`, `comment`, `tag`, `user`), each with `*.route.ts` / `*.controller.ts` / `*.service.ts` / `*.schema.ts`.
- **`src/middleware/error.middleware.ts`** — `AppError` → its status, `ZodError` → 400, Prisma `P2025` → 404, `P2002` → 409 (duplicate handle), else 500.
- **`src/utils/`** — `AppError(message, statusCode)`, `sendSuccess(res, message, data?, statusCode?)`.
- **`prisma/schema.prisma`** — provider `mysql`, generator `prisma-client` → `../generated/prisma`. Models: Better Auth core (`User` + `handle` unique?/`bio`, `Session`→`sessions`, `Account`→`accounts`, `Verification`→`verifications`) + domain (`Blog` + `coverImage`/`viewCount`, `Comment`, `Tag`, `Like` with `@@unique([blogId, userId])`, implicit `_BlogToTag`).


### API surface

- `POST /api/auth/*` — Better Auth (sign-up/email, sign-in/email, sign-out, get-session)
- `GET /api/blogs` — public + `optionalAuth`; query: `page`, `limit`, `search`, `tag` (slug), `authorId`, `status` (`published`|`draft`|`all` — drafts only visible to the author or admin); returns `{ blogs, pagination }`
- `GET /api/blogs/:id` — public + `optionalAuth` (adds `likedByMe`; increments `viewCount`)
- `POST /api/blogs` — auth; body: `title`, `shortDescription`, `content`, `published?`, `coverImage?` (URL), `tags?: string[]` (tags upserted by slug)
- `PATCH /api/blogs/:id`, `DELETE /api/blogs/:id` — auth + author-or-admin
- `POST /api/blogs/:id/like` — auth; toggle, returns `{ liked, likes }`
- `GET /api/comments/blog/:blogId` — public
- `POST /api/comments` — auth; `DELETE /api/comments/:id` — author-or-admin
- `GET /api/tags` — public; returns tags with `blogCount`
- `GET /api/users/me` — auth; profile + `stats` (`published`, `drafts`, `likesReceived`, `viewsReceived`)
- `PATCH /api/users/me` — auth; `name?`, `handle?` (3-30 lowercase/numbers/underscore, unique → 409 on clash), `bio?`, `image?`
- `GET /api/users/:id` — public profile + stats (no email)

### Frontend (`frontend/`)

- **`src/api/`** — API layer: `client.ts` (Axios instance, `withCredentials`, `baseURL` from `NEXT_PUBLIC_API_URL`, error-unwrapping interceptor), `blogs.ts`, `comments.ts`, `tags.ts`, `users.ts` (typed functions per resource).
- **`src/lib/auth-client.ts`** — `createAuthClient` from **`better-auth/react`** (NOT `better-auth/client` — the vanilla one has no `useSession` hook).
- **`src/lib/format.ts`** — `formatDate`/`formatMonoDate`/`readingTime`/`compactNumber`/`initials`.
- **`src/types/`** — types per feature: `api.ts` (envelope, pagination), `auth.ts` (SessionUser), `blog.ts` (Blog, Comment, Tag, LikeResult, BlogInput…), `user.ts` (UserProfile, AuthorStats, ProfileInput).
- **`src/schemas/`** — Zod schemas per feature: `auth.ts` (sign-in/sign-up), `blog.ts` (blog form, comment).
- **`src/stores/`** — Zustand: `auth-store.ts` (mirrors session user), `ui-store.ts` (search/tag/page filters).
- **`src/providers/query-provider.tsx`** — TanStack Query client (staleTime 30s, retry 1).
- **`src/components/`** — `navbar`, `footer`, `blog-card`, `pagination`, `states` (Loading/Error/Empty), `comments-section`, `form-field` (`Field`/`IconField` + `inputClass`/`iconInputClass`), `button` (`btn` class strings + `Button` + `Icon` for Material Symbols), `badge` (`StatusBadge`, `LiveDot`), `avatar` (initials fallback), `marquee` (topic strip), `editor-tabs` (Write/Preview tabs + `PreviewPanel`), `require-auth` (client-side guard redirecting to `/sign-in?next=`).
- **Pages**: `/` (hero + marquee + dispatch grid + debounced search + tag filter), `/blogs/[id]` (detail + optimistic like + view count + related + comments), `/blogs/[id]/edit` (two-column editor + settings sidebar + danger zone), `/write` (two-column editor + publishing sidebar), `/my-blogs` (Published/Drafts tabs + search + delete), `/profile` (identity banner + stats + edit form + recent bylines), `/(auth)/sign-in`, `/(auth)/sign-up`.
- **Next 16 Cache Components gotcha**: client pages that read `params` must be split — thin async server `page.tsx` (with `export const instant = false`) + client component file (e.g. `blog-detail.tsx`, `edit-blog.tsx`). `export const dynamic` is incompatible with `cacheComponents`.
- **Design system**: "Signal & Ledger" — light editorial theme. Tokens live in `src/app/globals.css` under `@theme` (Tailwind v4), mirroring `frontend/assets/designs/signal_ledger_design_system.md`: `primary` #0037B0, `primary-container`, `primary-tint`, `on-primary-tint`, `surface`/`surface-low`/`surface-lowest`/`surface-container`, `foreground`, `muted`, `border`, `outline`, `success`/`warning`/`danger`. Fonts: Source Serif 4 (`font-serif`), Source Sans 3 (`font-sans`), Source Code Pro (`font-mono`) via `next/font` in `layout.tsx`; **Material Symbols Outlined** via Google Fonts `<link>` + `.material-symbols-outlined` class in globals.css. Motion: `animate-marquee`, `animate-reveal` keyframes; `shadow-ambient` for floating cards.

## Conventions

- **Response shape**: `{ success, message, data? }` via `sendSuccess`; errors `{ success: false, message, errors? }`.
- **Controllers** are `async function`s (no try/catch) — errors bubble to `errorHandler`. Validation with Zod in the controller; service receives typed data.
- **Numeric IDs** validated with a `parseId`-style helper throwing `AppError("...", 400)`.
- **Authorization** in services (`assertAuthorOrAdmin`) throws `AppError(..., 403/404)`; auth *presence* in routes via middleware.
- **Schema changes**: edit `backend/prisma/schema.prisma`, then `prisma generate` + `prisma migrate dev`. Models use `@@map` for snake_case where created that way.
- **Prisma 7**: config in `backend/prisma7.config.ts`; datasource has no `url` in schema.
- **Env**: `backend/.env` needs `DATABASE_URL`, `PORT` (3002), `BACKEND_URL`, `FRONTEND_URL`, `BETTER_AUTH_SECRET` (see `backend/.env.example`). `frontend/.env.local` needs `NEXT_PUBLIC_API_URL` (see `frontend/.env.example`).
- **Hygiene**: root `.gitignore` covers logs, `.next/`, `backend/generated/`, env files. No `*.log` files or `*.tsbuildinfo` should be committed.