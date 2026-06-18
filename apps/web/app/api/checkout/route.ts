import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getPaymentGateway } from '@/lib/payments'
import { createOrderNumber } from '@/lib/payments/order-number'

function getOrigin(req: NextRequest) {
  const proto = req.headers.get('x-forwarded-proto') ?? 'http'
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  return host ? `${proto}://${host}` : req.nextUrl.origin
}

async function getFirstLesson(courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      chapters: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' }, take: 1 } },
        take: 1,
      },
    },
  })
  const firstLesson = course?.chapters[0]?.lessons[0]
  return { courseSlug: course?.slug ?? null, firstLessonSlug: firstLesson?.slug ?? null }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if ((session.user as { role?: string }).role === 'ADMIN') {
    return NextResponse.json(
      { error: 'Admin tidak dapat membeli kursus' },
      { status: 403 }
    )
  }

  const body = (await req.json().catch(() => null)) as { courseId?: string } | null
  if (!body?.courseId) {
    return NextResponse.json({ error: 'courseId required' }, { status: 400 })
  }

  const course = await db.course.findUnique({
    where: { id: body.courseId },
    select: { id: true, slug: true, title: true, price: true, published: true },
  })
  if (!course || !course.published) return NextResponse.json({ error: 'Course not found' }, { status: 404 })

  const existingEnrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
  })
  if (existingEnrollment) {
    const firstLesson = await getFirstLesson(course.id)
    return NextResponse.json({ success: true, alreadyEnrolled: true, ...firstLesson })
  }

  const amount = Math.max(0, Math.round(course.price))
  if (amount <= 0) {
    await db.enrollment.upsert({
      where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
      update: {},
      create: { userId: session.user.id, courseId: course.id },
    })
    const firstLesson = await getFirstLesson(course.id)
    return NextResponse.json({ success: true, free: true, ...firstLesson })
  }

  const reusableOrder = await db.order.findFirst({
    where: {
      userId: session.user.id,
      courseId: course.id,
      amount,
      status: 'PENDING',
      provider: 'PAKASIR',
      checkoutUrl: { not: null },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (reusableOrder?.checkoutUrl) {
    return NextResponse.json({
      success: true,
      requiresPayment: true,
      orderNumber: reusableOrder.orderNumber,
      checkoutUrl: reusableOrder.checkoutUrl,
    })
  }

  const orderNumber = createOrderNumber()
  const order = await db.order.create({
    data: {
      orderNumber,
      userId: session.user.id,
      courseId: course.id,
      amount,
      currency: 'IDR',
      status: 'PENDING',
      provider: 'PAKASIR',
      providerPaymentMethod: 'QRIS',
    },
  })

  const checkout = await getPaymentGateway().createCheckout({
    order,
    origin: getOrigin(req),
    redirectPath: `/orders/${order.orderNumber}`,
  })

  await db.order.update({
    where: { id: order.id },
    data: {
      checkoutUrl: checkout.checkoutUrl,
      expiredAt: checkout.expiresAt,
      providerPayload: (checkout.providerPayload ?? undefined) as never,
    },
  })

  return NextResponse.json({
    success: true,
    requiresPayment: true,
    orderNumber: order.orderNumber,
    checkoutUrl: checkout.checkoutUrl,
  })
}
