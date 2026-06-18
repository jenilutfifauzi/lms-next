import type { ReactNode } from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sertifikat | LMS',
}

export default function CertificateLayout({ children }: { children: ReactNode }) {
  return <div className="bg-white">{children}</div>
}
