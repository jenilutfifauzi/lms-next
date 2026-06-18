import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getPaymentGateway } from '@/lib/payments'
import { markOrderPaid } from '@/lib/orders'

type Params = { params: Promise<{ orderNumber: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderNumber } = await params
  const isAdmin = (session.user as { role?: string }).role === 'ADMIN'
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: { course: { select: { slug: true } } },
  })

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (!isAdmin && order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (order.status === 'PAID') {
    return NextResponse.json({ success: true, status: order.status, courseSlug: order.course.slug })
  }

  const verification = await getPaymentGateway().verifyPaidTransaction(order.orderNumber, order.amount)
  const eventKey = `refresh:${order.orderNumber}:${Date.now()}`
  await db.paymentEvent.create({
    data: {
      orderId: order.id,
      provider: 'PAKASIR',
      eventType: 'manual_refresh',
      eventKey,
      rawPayload: (verification.ok ? verification.detail.raw : { reason: verification.reason, detail: verification.detail?.raw ?? null }) as never,
verified: verification.ok,
    },
  })

  if (!verification.ok) {
    return NextResponse.json({ success: true, status: order.status, message: verification.reason })
  }

  const paidOrder = await markOrderPaid(order.orderNumber, verification.detail.raw)
  return NextResponse.json({ success: true, status: paidOrder.status, courseSlug: order.course.slug })
}
