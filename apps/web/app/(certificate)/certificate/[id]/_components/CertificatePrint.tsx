'use client'

import { Award, ArrowLeft, Printer } from 'lucide-react'

type Props = {
  certNumber: string
  studentName: string
  courseTitle: string
  courseLevel: string
  completedAt: string
}

export function CertificatePrint({
  certNumber,
  studentName,
  courseTitle,
  courseLevel,
  completedAt,
}: Props) {
  const date = new Date(completedAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      <div className="print:hidden sticky top-0 z-30 flex flex-col gap-2 border-b bg-background/95 p-3 backdrop-blur sm:flex-row sm:justify-end sm:p-4">
        <button
          onClick={() => window.history.back()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-muted"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Printer className="size-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      <main className="min-h-screen bg-gray-100 px-3 py-6 print:m-0 print:bg-white print:p-0 sm:p-8">
        <div className="mx-auto w-full max-w-5xl pb-4 print:p-0">
          <section
            className="relative mx-auto aspect-[1.414/1] w-full overflow-hidden bg-white text-gray-900 shadow-2xl print:h-screen print:w-full print:max-w-none print:shadow-none"
            aria-label={`Sertifikat ${certNumber}`}
          >
            <div className="pointer-events-none absolute inset-3 z-10 border-4 border-yellow-400 sm:inset-4" />
            <div className="pointer-events-none absolute inset-5 z-10 border border-yellow-300 sm:inset-6" />

            <div
              className="absolute inset-0 opacity-[0.035]"
              style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, #000 1px, transparent 0)',
                backgroundSize: '28px 28px',
              }}
            />

            <Award className="absolute left-8 top-8 size-14 text-yellow-600 opacity-20" />
            <Award className="absolute right-8 top-8 size-14 rotate-12 text-yellow-600 opacity-20" />
            <Award className="absolute bottom-8 left-8 size-14 -rotate-12 text-yellow-600 opacity-20" />
            <Award className="absolute bottom-8 right-8 size-14 text-yellow-600 opacity-20" />

            <div className="relative z-20 flex h-full flex-col items-center justify-center gap-4 px-12 py-10 text-center sm:gap-5 sm:px-16 sm:py-12">
              <header className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-yellow-600 sm:text-xs">
                  Platform LMS
                </p>
                <h1 className="text-2xl font-extrabold tracking-wide sm:text-4xl">
                  SERTIFIKAT KELULUSAN
                </h1>
                <div className="mx-auto h-1 w-24 rounded-full bg-yellow-400" />
              </header>

              <section className="space-y-2">
                <p className="text-sm text-gray-500">Dengan bangga diberikan kepada</p>
                <p
                  className="text-3xl font-bold tracking-tight sm:text-5xl"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  {studentName}
                </p>
              </section>

              <section className="max-w-2xl space-y-2">
                <p className="text-sm text-gray-500">telah berhasil menyelesaikan kursus</p>
                <p className="text-xl font-bold leading-tight text-primary sm:text-2xl">
                  &ldquo;{courseTitle}&rdquo;
                </p>
                <p className="text-sm text-gray-500">
                  Tingkat: <span className="font-medium text-gray-700">{courseLevel}</span>
                </p>
              </section>

              <section className="space-y-1 pt-2">
                <p className="text-sm text-gray-600">
                  Diselesaikan pada <span className="font-semibold">{date}</span>
                </p>
                <p className="break-all font-mono text-xs tracking-wider text-gray-400">
                  No. Sertifikat: {certNumber}
                </p>
              </section>

              <footer className="flex flex-col items-center gap-1 pt-3">
                <div className="w-36 border-b border-gray-400" />
                <p className="text-xs text-gray-500">Direktur Platform</p>
              </footer>
            </div>
          </section>
        </div>
      </main>

      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 0; }
          html, body { margin: 0; background: white; }
        }
      `}</style>
    </>
  )
}
