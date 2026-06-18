import NextAuth, { type NextAuthResult } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { authConfig } from './auth.config'

// Node.js runtime only — NOT used in Edge middleware
// Import db lazily to avoid edge bundling issues
async function getDb() {
  const { db } = await import('./db')
  return db
}

const authResult: NextAuthResult = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const bcrypt = await import('bcryptjs')
        const db = await getDb()
        const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        })
        if (!user || !user.password) return null
        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )
        if (!valid) return null
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as { id?: string; role?: string }).role
      }
      return token
    },
    session({ session, token }) {
      session.user.id = token.id as string
      ;(session.user as { id: string; role?: string }).role = token.role as string
      return session
    },
    authorized: authConfig.callbacks?.authorized,
  },
  pages: { signIn: '/login' },
})

export const handlers = authResult.handlers
export const signIn: NextAuthResult['signIn'] = authResult.signIn
export const signOut: NextAuthResult['signOut'] = authResult.signOut
export const auth: NextAuthResult['auth'] = authResult.auth
