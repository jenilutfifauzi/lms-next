import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getPaymentGateway } from '@/lib/payments'
import { markOrderPaid } from '@/lib/orders'

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

export async function POST(req: NextRequest) {
  const payload = asRecord(await req.json().catch(() => null))
  const orderId = typeof payload.order_id === 'string' ? payload.order_id : null
  const amountValue = payload.amount
  const amount = typeof amountValue === 'number' ? amountValue : Number(amountValue)

  if (!orderId || !Number.isFinite(amount)) {
    return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 })
  }

  const order = await db.order.findUnique({ where: { orderNumber: orderId } })
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (order.amount !== amount) {
    await db.paymentEvent.create({
      data: {
        orderId: order.id,
        provider: 'PAKASIR',
        eventType: 'webhook_amount_mismatch',
        eventKey: `webhook:${orderId}:${payload.completed_at ?? Date.now()}:amount-mismatch`,
        rawPayload: payload as never,
        verified: false,
      },
    })
    return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
  }

  const verification = await getPaymentGateway().verifyPaidTransaction(order.orderNumber, order.amount)
  const eventKey = `webhook:${orderId}:${payload.completed_at ?? payload.status ?? Date.now()}`

  await db.paymentEvent.upsert({
    where: { eventKey },
    update: { rawPayload: payload as never, verified: verification.ok },
    create: {
      orderId: order.id,
      provider: 'PAKASIR',
      eventType: 'webhook',
      eventKey,
      rawPayload: payload as never,
      verified: verification.ok,
    },
  })

  if (!verification.ok) {
    return NextResponse.json({ success: true, verified: false, message: verification.reason })
  }

  await markOrderPaid(order.orderNumber, verification.detail.raw)
  return NextResponse.json({ success: true, verified: true })
}
