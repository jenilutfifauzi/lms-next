import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'
import { OrderStatusActions } from './_components/OrderStatusActions'

const statusLabel: Record<string, string> = {
  PENDING: 'Menunggu Pembayaran',
  PAID: 'Lunas',
  CANCELLED: 'Dibatalkan',
  EXPIRED: 'Kedaluwarsa',
  FAILED: 'Gagal',
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

type Props = { params: Promise<{ orderNumber: string }> }

export default async function OrderDetailPage({ params }: Props) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const { orderNumber } = await params
  const isAdmin = session.user.role === 'ADMIN'
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: {
      course: { select: { title: true, slug: true, description: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  })

  if (!order) notFound()
  if (!isAdmin && order.userId !== session.user.id) redirect('/dashboard')

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 space-y-2">
        <Button asChild variant="ghost" className="px-0">
          <Link href="/dashboard">← Kembali ke Dashboard</Link>
        </Button>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Detail Order</h1>
        <p className="break-all text-sm text-muted-foreground">{order.orderNumber}</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">
              <h2 className="text-lg font-semibold leading-tight">{order.course.title}</h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">{order.course.description}</p>
            </div>
            <Badge variant={order.status === 'PAID' ? 'default' : 'secondary'} className="w-fit">
              {statusLabel[order.status] ?? order.status}
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 p-4 text-sm sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-muted-foreground">Total Pembayaran</p>
            <p className="text-xl font-bold">{formatRupiah(order.amount)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Provider</p>
            <p className="font-medium">{order.provider} · {order.providerPaymentMethod}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dibuat</p>
            <p>{new Date(order.createdAt).toLocaleString('id-ID')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dibayar</p>
            <p>{order.paidAt ? new Date(order.paidAt).toLocaleString('id-ID') : '-'}</p>
          </div>
        </div>

        <div className="border-t p-4 sm:p-6">
          <OrderStatusActions
            orderNumber={order.orderNumber}
            status={order.status}
            checkoutUrl={order.checkoutUrl}
            courseSlug={order.course.slug}
          />
        </div>
      </div>
    </div>
  )
}
