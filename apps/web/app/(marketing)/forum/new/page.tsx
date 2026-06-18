import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { ThreadForm } from '@/components/forum/ThreadForm'

export const metadata: Metadata = {
  title: 'Buat Thread Baru',
}

export default async function NewThreadPage() {
  const session = await auth()
  if (!session?.user) redirect('/login?callbackUrl=/forum/new')

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Buat Thread Baru</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ajukan pertanyaan atau mulai diskusi dengan komunitas
        </p>
      </div>
      <div className="rounded-xl border bg-card p-6">
        <ThreadForm />
      </div>
    </div>
  )
}
