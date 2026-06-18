import type { NextAuthConfig } from 'next-auth'

// Edge-compatible auth config (no Prisma/Node.js modules)
// Used by middleware for route protection
export const authConfig: NextAuthConfig = {
  providers: [], // providers configured in auth.ts (Node runtime only)
  trustHost: true, // Allow CF tunnel / any proxy host
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isProtected =
        nextUrl.pathname.startsWith('/learn') ||
        nextUrl.pathname.startsWith('/admin') ||
        nextUrl.pathname.startsWith('/dashboard')
      if (isProtected && !isLoggedIn) {
        return Response.redirect(new URL('/login', nextUrl))
      }
      return true
    },
  },
  pages: { signIn: '/login' },
}
