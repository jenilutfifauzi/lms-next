import { db } from '@/lib/db'

export async function markOrderPaid(orderNumber: string, providerPayload: Record<string, unknown>) {
  const now = new Date()

  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { orderNumber },
      select: { id: true, userId: true, courseId: true, status: true },
    })

    if (!order) throw new Error('Order not found')

    const paidOrder = await tx.order.update({
      where: { orderNumber },
      data: {
        status: 'PAID',
        paidAt: order.status === 'PAID' ? undefined : now,
        providerPayload: providerPayload as never,
        failureReason: null,
      },
      include: {
        course: { select: { slug: true } },
      },
    })

    await tx.enrollment.upsert({
      where: {
        userId_courseId: { userId: order.userId, courseId: order.courseId },
      },
      update: {},
      create: { userId: order.userId, courseId: order.courseId },
    })

    return paidOrder
  })
}

export function publicOrderSelect(userId?: string) {
  return {
    id: true,
    orderNumber: true,
    amount: true,
    currency: true,
    status: true,
    provider: true,
    providerPaymentMethod: true,
    checkoutUrl: true,
    paidAt: true,
    expiredAt: true,
    createdAt: true,
    updatedAt: true,
    userId: userId ? true : false,
    course: {
      select: {
        id: true,
        title: true,
        slug: true,
        thumbnail: true,
      },
    },
  }
}
