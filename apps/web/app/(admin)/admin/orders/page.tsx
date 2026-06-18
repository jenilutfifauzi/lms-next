import Link from 'next/link'
import { db } from '@/lib/db'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'

export const metadata = { title: 'Order | LMS Admin' }

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  PAID: 'default',
  PENDING: 'secondary',
  CANCELLED: 'outline',
  EXPIRED: 'outline',
  FAILED: 'destructive',
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      course: { select: { title: true, slug: true } },
      user: { select: { name: true, email: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Order Pembayaran</h1>
        <p className="text-sm text-muted-foreground">Pantau transaksi kursus berbayar dan status verifikasi Pakasir.</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="min-w-[880px] text-sm">
            <thead>
              <tr className="border-b bg-muted/30 text-left">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Siswa</th>
                <th className="px-4 py-3 font-medium">Kursus</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    Belum ada order.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="max-w-[180px] truncate font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{order.provider} · {order.providerPaymentMethod}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.user.name ?? 'Tanpa nama'}</p>
                      <p className="max-w-[190px] truncate text-xs text-muted-foreground">{order.user.email}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[220px] truncate">{order.course.title}</td>
                    <td className="px-4 py-3 font-medium">{formatRupiah(order.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[order.status] ?? 'secondary'}>{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/orders/${order.orderNumber}`}>Detail</Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
