# InkWell — Full-Stack Blog Platform

A modern blog platform: read, write, comment, and like posts.

- **Backend** (`backend/`) — Express 5 + TypeScript + Prisma 7 (TiDB/MySQL) + Better Auth
- **Frontend** (`frontend/`) — Next.js 16 + TailwindCSS v4 + Framer Motion + Zustand + TanStack Query + Axios + Zod

The two folders are **independent projects** — install and run each one separately.

## Prerequisites

- Node.js 20+
- pnpm 11+
- A TiDB (or MySQL-compatible) database

## Setup

### 1. Backend

```bash
cd backend
pnpm install
```

> If pnpm warns about ignored build scripts, run `pnpm approve-builds` and allow `prisma`, `@prisma/engines`, and `esbuild`.

Create `backend/.env`:

```env
DATABASE_URL=mysql://user:pass@host:4000/dbname
PORT=3002
BACKEND_URL=http://localhost:3002
FRONTEND_URL=http://localhost:3001
BETTER_AUTH_SECRET=<a-long-random-string>
```

Then:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm dev        # API on http://localhost:3002
```

### 2. Frontend

```bash
cd frontend
pnpm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3002
```

Then:

```bash
pnpm dev        # App on http://localhost:3001
```

## API Overview

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/*` | — | Better Auth (sign-up, sign-in, sign-out, session) |
| GET | `/api/blogs` | — | List posts (`page`, `limit`, `search`, `tag`, `authorId`) |
| GET | `/api/blogs/:id` | optional | Post detail (includes `likedByMe` when signed in) |
| POST | `/api/blogs` | ✅ | Create post (`title`, `shortDescription`, `content`, `tags[]`) |
| PATCH | `/api/blogs/:id` | ✅ author | Update post |
| DELETE | `/api/blogs/:id` | ✅ author | Delete post |
| POST | `/api/blogs/:id/like` | ✅ | Toggle like |
| GET | `/api/comments/blog/:blogId` | — | List comments |
| POST | `/api/comments` | ✅ | Add comment |
| DELETE | `/api/comments/:id` | ✅ author | Delete comment |
| GET | `/api/tags` | — | List tags with counts |

All responses use `{ success, message, data? }`.

## Features

- Email/password auth with cookie sessions (Better Auth)
- Paginated blog feed with debounced search and tag filtering
- Rich post pages with optimistic likes and threaded comments
- Write / edit / delete posts (author-only), "My Posts" dashboard
- Dark theme, Framer Motion animations, loading/empty/error states