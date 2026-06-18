import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  const { pathname } = request.nextUrl

  // Unauthenticated — redirect to login
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  const role = token.role as string | undefined

  // ADMIN trying to access member area → send to /admin
  if (
    (pathname.startsWith('/dashboard') || pathname.startsWith('/learn')) &&
    role === 'ADMIN'
  ) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  // Non-ADMIN trying to access admin area → send to /dashboard
  if (pathname.startsWith('/admin') && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/learn/:path*', '/admin/:path*', '/dashboard/:path*'],
}
