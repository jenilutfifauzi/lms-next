'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import { GraduationCap, Loader2 } from 'lucide-react'

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginForm />
    </Suspense>
  )
}

function LoginPageFallback() {
  return (
    <Card>
      <CardHeader className="text-center space-y-1">
        <div className="flex justify-center mb-2">
          <GraduationCap className="size-8 text-primary" />
        </div>
        <CardTitle className="text-2xl">Masuk ke LMS</CardTitle>
        <CardDescription>Memuat form masuk...</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-10 animate-pulse rounded-md bg-muted" />
        <div className="h-10 animate-pulse rounded-md bg-muted" />
        <div className="h-10 animate-pulse rounded-md bg-muted" />
      </CardContent>
    </Card>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Email atau password salah')
      } else {
        const sessionRes = await fetch('/api/auth/session')
        const session = await sessionRes.json()
        const role = (session?.user?.role ?? '') as string

        if (role === 'ADMIN') {
          const dest = callbackUrl.startsWith('/admin') ? callbackUrl : '/admin'
          router.push(dest)
        } else {
          const dest =
            callbackUrl.startsWith('/dashboard') || callbackUrl.startsWith('/learn')
              ? callbackUrl
              : '/dashboard'
          router.push(dest)
        }
        router.refresh()
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="text-center space-y-1">
        <div className="flex justify-center mb-2">
          <GraduationCap className="size-8 text-primary" />
        </div>
        <CardTitle className="text-2xl">Masuk ke LMS</CardTitle>
        <CardDescription>
          Masukkan email dan password Anda
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full gap-2" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            Masuk
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center text-sm text-muted-foreground">
        Belum punya akun?{' '}
        <Link href="/register" className="ml-1 text-primary hover:underline">
          Daftar sekarang
        </Link>
      </CardFooter>
    </Card>
  )
}
