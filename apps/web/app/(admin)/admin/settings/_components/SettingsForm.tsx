'use client'

import { useMemo, useState } from 'react'
import { Button } from '@workspace/ui/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
import { Textarea } from '@workspace/ui/components/textarea'
import { toast } from '@workspace/ui/components/sonner'
import { Globe2, Mail, Save, Settings2, Share2, Sparkles } from 'lucide-react'
import type { SiteSettings } from '@/lib/settings'

type SettingsFormProps = {
  initialSettings: SiteSettings
}

type TextSettingKey = Exclude<keyof SiteSettings, 'maintenanceMode'>

type TextField = {
  key: TextSettingKey
  label: string
  placeholder: string
  type?: 'text' | 'email' | 'url'
  multiline?: boolean
}

const brandingFields: TextField[] = [
  { key: 'siteName', label: 'Nama Platform', placeholder: 'LMS Course' },
  {
    key: 'siteDescription',
    label: 'Deskripsi Singkat',
    placeholder: 'Platform belajar online...',
    multiline: true,
  },
  { key: 'logoUrl', label: 'URL Logo', placeholder: 'https://example.com/logo.png', type: 'url' },
  { key: 'faviconUrl', label: 'URL Favicon', placeholder: 'https://example.com/favicon.ico', type: 'url' },
]

const contactFields: TextField[] = [
  { key: 'contactEmail', label: 'Email Kontak', placeholder: 'admin@lms.com', type: 'email' },
  { key: 'supportWhatsapp', label: 'WhatsApp Support', placeholder: '+62 812-xxxx-xxxx' },
]

const certificateFields: TextField[] = [
  { key: 'certificateIssuer', label: 'Penerbit Sertifikat', placeholder: 'LMS Course' },
  { key: 'footerText', label: 'Footer / Copyright', placeholder: '© 2026 LMS Course...', multiline: true },
]

const socialFields: TextField[] = [
  { key: 'facebookUrl', label: 'Facebook URL', placeholder: 'https://facebook.com/brand', type: 'url' },
  { key: 'instagramUrl', label: 'Instagram URL', placeholder: 'https://instagram.com/brand', type: 'url' },
  { key: 'youtubeUrl', label: 'YouTube URL', placeholder: 'https://youtube.com/@brand', type: 'url' },
]

function asText(value: SiteSettings[keyof SiteSettings]) {
  return typeof value === 'boolean' ? String(value) : value
}

function SettingsSection({
  title,
  description,
  icon: Icon,
  fields,
  settings,
  onChange,
}: {
  title: string
  description: string
  icon: typeof Globe2
  fields: TextField[]
  settings: SiteSettings
  onChange: (key: TextSettingKey, value: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <Icon className="size-5" />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key} className={field.multiline ? 'space-y-2 md:col-span-2' : 'space-y-2'}>
            <Label htmlFor={field.key}>{field.label}</Label>
            {field.multiline ? (
              <Textarea
                id={field.key}
                value={asText(settings[field.key])}
                placeholder={field.placeholder}
                rows={3}
                onChange={(event) => onChange(field.key, event.target.value)}
              />
            ) : (
              <Input
                id={field.key}
                type={field.type ?? 'text'}
                value={asText(settings[field.key])}
                placeholder={field.placeholder}
                onChange={(event) => onChange(field.key, event.target.value)}
              />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [savedSettings, setSavedSettings] = useState<SiteSettings>(initialSettings)
  const [settings, setSettings] = useState<SiteSettings>(initialSettings)
  const [isSaving, setIsSaving] = useState(false)

  const hasChanges = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSettings),
    [settings, savedSettings]
  )

  function updateText(key: TextSettingKey, value: string) {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  function updateBoolean(key: keyof SiteSettings, value: boolean) {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  async function saveSettings() {
    setIsSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const firstError = data?.errors ? Object.values(data.errors)[0] : data?.error
        throw new Error(typeof firstError === 'string' ? firstError : `Gagal menyimpan pengaturan (${res.status})`)
      }
      if (!data?.settings) {
        throw new Error('Response pengaturan tidak valid')
      }
      setSettings(data.settings)
      setSavedSettings(data.settings)
      toast.success('Pengaturan berhasil disimpan')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menyimpan pengaturan')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <SettingsSection
            title="Branding"
            description="Identitas dasar platform dan aset visual berbasis URL."
            icon={Sparkles}
            fields={brandingFields}
            settings={settings}
            onChange={updateText}
          />
          <SettingsSection
            title="Kontak"
            description="Informasi yang dapat dipakai untuk halaman bantuan atau footer."
            icon={Mail}
            fields={contactFields}
            settings={settings}
            onChange={updateText}
          />
          <SettingsSection
            title="Sertifikat"
            description="Teks penerbit dan footer untuk pengalaman sertifikat."
            icon={Globe2}
            fields={certificateFields}
            settings={settings}
            onChange={updateText}
          />
          <SettingsSection
            title="Sosial Media"
            description="Link sosial opsional untuk dipakai di tampilan publik."
            icon={Share2}
            fields={socialFields}
            settings={settings}
            onChange={updateText}
          />
        </div>

        <div className="space-y-4">
          <Card className="lg:sticky lg:top-6">
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Settings2 className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Preview & Sistem</CardTitle>
                  <CardDescription>Ringkasan pengaturan yang akan disimpan.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-lg font-bold">{settings.siteName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{settings.siteDescription}</p>
                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <p>{settings.contactEmail}</p>
                  {settings.supportWhatsapp && <p>{settings.supportWhatsapp}</p>}
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-xl border p-3">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(event) => updateBoolean('maintenanceMode', event.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">Maintenance mode</span>
                  <span className="block text-xs text-muted-foreground">
                    Status disimpan untuk fitur lockout publik berikutnya; belum memblokir route saat ini.
                  </span>
                </span>
              </label>

              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <Button onClick={saveSettings} disabled={isSaving || !hasChanges} className="gap-2">
                  <Save className="size-4" />
                  {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving || !hasChanges}
                  onClick={() => setSettings(savedSettings)}
                >
                  Reset Perubahan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
