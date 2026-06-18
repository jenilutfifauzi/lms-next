import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { CertificatePrint } from './_components/CertificatePrint'

type Props = { params: Promise<{ id: string }> }

export default async function CertificatePage({ params }: Props) {
  const { id } = await params

  const cert = await db.certificate.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, level: true } },
    },
  })

  if (!cert) notFound()

  return (
    <CertificatePrint
      certNumber={cert.certificateNumber}
      studentName={cert.user.name ?? cert.user.email}
      courseTitle={cert.course.title}
      courseLevel={cert.course.level}
      completedAt={cert.completedAt.toISOString()}
    />
  )
}
