'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@workspace/ui/components/button'
import { Loader2, RefreshCw } from 'lucide-react'

type Props = {
  orderNumber: string
  status: string
  checkoutUrl?: string | null
  courseSlug: string
}

export function OrderStatusActions({ orderNumber, status, checkoutUrl, courseSlug }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/orders/${orderNumber}/refresh`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Gagal refresh status')
      if (data.status === 'PAID') {
        router.refresh()
        setMessage('Pembayaran terverifikasi. Akses kursus sudah aktif.')
        return
      }
      setMessage(data.message ?? 'Pembayaran belum terverifikasi.')
      router.refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Gagal refresh status')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      {status === 'PAID' ? (
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/courses/${courseSlug}`}>Buka Kursus</Link>
        </Button>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          {checkoutUrl && (
            <Button asChild className="w-full sm:w-auto">
              <a href={checkoutUrl}>Lanjut Bayar</a>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={refresh}
            disabled={loading}
            className="w-full gap-2 sm:w-auto"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            Cek Status
          </Button>
        </div>
      )}
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  )
}
