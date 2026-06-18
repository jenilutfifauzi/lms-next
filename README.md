# LMS Next

Full-stack LMS built with Next.js 16, React 19, Prisma 7, PostgreSQL, NextAuth v5, and shadcn/ui in a Turborepo monorepo.

## Features

- Public landing page, course catalog, and course detail pages
- Email/password authentication with role-based routing
- Member dashboard with enrolled courses and learning progress
- Lesson player with video, markdown content, sidebar navigation, and completion tracking
- Certificate center and print-friendly certificate page
- Forum threads, replies, likes, pinning, and delete permissions
- Admin dashboard with platform stats
- Admin course management: create/edit/delete, publish toggle, chapters, lessons, and reordering
- Admin users, certificates, and site settings management
- Mobile-first responsive layouts for landing, member, learn, and admin areas

## Tech Stack

- Next.js 16.2.6
- React 19
- Prisma 7 + PostgreSQL
- NextAuth v5 beta
- Tailwind CSS 4 + shadcn/ui workspace components
- Turborepo + pnpm
- react-player v3

## Project Structure

```txt
apps/web/              Next.js app
packages/ui/           Shared shadcn/ui components
packages/eslint-config Shared ESLint config
packages/typescript-config Shared TS config
specs/                 Feature specs and implementation notes
```

## Local Development

```bash
pnpm install
cp apps/web/.env.example apps/web/.env # if an example file is added later
```

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Set `DATABASE_URL` in `apps/web/.env`, then run Prisma commands from `apps/web`:

```bash
cd apps/web
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma db seed
```

Start the app:

```bash
pnpm dev --filter web
```

Default dev port used in this project: `3002`.

## Verification

From `apps/web`:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Notes

- Next.js 16 uses `proxy.ts` instead of `middleware.ts`.
- `react-player` v3 uses `src`, not `url`.
- Keep `.env*`, local DB files, `node_modules`, `.next`, and local agent state out of git.
