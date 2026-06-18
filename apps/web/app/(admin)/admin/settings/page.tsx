import { getSiteSettings } from '@/lib/settings'
import { SettingsForm } from './_components/SettingsForm'

export const metadata = { title: 'Pengaturan | Admin LMS' }

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings()

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Pengaturan Platform</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Kelola branding, kontak, sertifikat, sosial media, dan flag sistem LMS.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  )
}
