<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:shadcn-ui-rules -->
# shadcn/ui Component Rules

## Available components in `@workspace/ui/components/*`
Always prefer these over manual `<div>` implementations:

| Component | Import path |
|-----------|-------------|
| `Accordion, AccordionContent, AccordionItem, AccordionTrigger` | `@workspace/ui/components/accordion` |
| `Avatar, AvatarFallback, AvatarImage` | `@workspace/ui/components/avatar` |
| `Badge` | `@workspace/ui/components/badge` |
| `Button` | `@workspace/ui/components/button` |
| `Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction, CardFooter` | `@workspace/ui/components/card` |
| `DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger` | `@workspace/ui/components/dropdown-menu` |
| `Input` | `@workspace/ui/components/input` |
| `Label` | `@workspace/ui/components/label` |
| `Progress` | `@workspace/ui/components/progress` |
| `Separator` | `@workspace/ui/components/separator` |

## NOT available — use plain HTML/div
- scroll-area → use `overflow-y-auto` on a div
- skeleton → use `animate-pulse` div
- sheet / dialog / tooltip / tabs → plain HTML + Tailwind

## Card usage pattern
```tsx
// Card b0 preset: image first-child = full-bleed top, no padding-top
<Card className="p-0 overflow-hidden">
  <img ... />           {/* full-bleed — no pt */}
  <CardContent>...</CardContent>
</Card>
```

## ⚠️ CardFooter gotcha
`CardFooter` di shadcn b0 preset punya `bg-muted/50` + `border-t` bawaan
→ tampilannya split/terpisah, jelek untuk course card
→ **CourseCard pakai `<div className="p-4">` biasa**, bukan `<Card>` + `<CardFooter>`

## Project conventions
- All imports from `@workspace/ui/components/*` (NOT local `@/components/ui/*`)
- Utility: `import { cn } from '@workspace/ui/lib/utils'`
- Lucide icons: `lucide-react`
<!-- END:shadcn-ui-rules -->

<!-- BEGIN:project-info -->
# Project Info

- **App**: `/home/jenlut/PROJECT/course-lms-app/course-lms/apps/web`
- **Stack**: Next.js 16.2.6, Prisma v7 + PostgreSQL, NextAuth v5, Zustand, react-player v3
- **DB**: PostgreSQL via Docker Compose (`localhost:5433`, database `lms_db`) — local seed users: `admin@lms.com`/`admin123`, `budi@example.com`/`student123`
- **Dev port**: 3002
- **CF Tunnel**: use `cloudflared tunnel --config /dev/null --url http://localhost:3002`

## Prisma v7 adapter pattern
```ts
// CORRECT
import { PrismaPg } from '@prisma/adapter-pg'
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })

// WRONG — Prisma v7 PostgreSQL needs an explicit adapter
const prisma = new PrismaClient()
```

## Next.js 16 CF Tunnel config
```ts
// next.config.ts
const nextConfig = {
  allowedDevOrigins: ['*.trycloudflare.com'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }]
  }
}
```

## Middleware pattern (Edge-compatible)
- Do NOT import Prisma/`bcryptjs`/Node modules in `middleware.ts`
- Use `next-auth/jwt` `getToken()` for route protection in middleware
- Keep Prisma imports in `lib/auth.ts` (Node runtime only)
<!-- END:project-info -->

<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
<!-- SPECKIT END -->
