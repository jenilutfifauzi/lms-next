import { db } from './db'

export type SiteSettings = {
  siteName: string
  siteDescription: string
  contactEmail: string
  supportWhatsapp: string
  logoUrl: string
  faviconUrl: string
  certificateIssuer: string
  footerText: string
  facebookUrl: string
  instagramUrl: string
  youtubeUrl: string
  maintenanceMode: boolean
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'LMS Course',
  siteDescription: 'Platform belajar online untuk meningkatkan skill Anda.',
  contactEmail: 'admin@lms.com',
  supportWhatsapp: '',
  logoUrl: '',
  faviconUrl: '',
  certificateIssuer: 'LMS Course',
  footerText: '© 2026 LMS Course. All rights reserved.',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  maintenanceMode: false,
}

export type SiteSettingsKey = keyof SiteSettings

type SettingValue = SiteSettings[SiteSettingsKey]

const SETTING_KEYS = Object.keys(DEFAULT_SITE_SETTINGS) as SiteSettingsKey[]
const BOOLEAN_KEYS = new Set<SiteSettingsKey>(['maintenanceMode'])
const URL_KEYS = new Set<SiteSettingsKey>([
  'logoUrl',
  'faviconUrl',
  'facebookUrl',
  'instagramUrl',
  'youtubeUrl',
])
const EMAIL_KEYS = new Set<SiteSettingsKey>(['contactEmail'])

export function isSiteSettingsKey(key: string): key is SiteSettingsKey {
  return SETTING_KEYS.includes(key as SiteSettingsKey)
}

function serializeSettingValue(value: SettingValue) {
  return typeof value === 'boolean' ? String(value) : value
}

function parseSettingValue(key: SiteSettingsKey, value: string): SettingValue {
  if (BOOLEAN_KEYS.has(key)) return (value === 'true') as SettingValue
  return value as SettingValue
}

function isValidOptionalUrl(value: string) {
  if (!value) return true
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false

    const hostname = url.hostname.toLowerCase()
    if (
      hostname === 'localhost' ||
      hostname === '::1' ||
      hostname.startsWith('127.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    ) {
      return false
    }

    return true
  } catch {
    return false
  }
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function validateSiteSettingsInput(input: unknown) {
  const errors: Record<string, string> = {}
  const values: Partial<SiteSettings> = {}

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { values, errors: { form: 'Payload pengaturan tidak valid' } }
  }

  const payload = input as Record<string, unknown>
  let acceptedKeyCount = 0

  for (const [key, rawValue] of Object.entries(payload)) {
    if (!isSiteSettingsKey(key)) {
      errors[key] = 'Field pengaturan tidak dikenal'
      continue
    }
    acceptedKeyCount += 1

    if (BOOLEAN_KEYS.has(key)) {
      if (typeof rawValue !== 'boolean') {
        errors[key] = 'Nilai harus true atau false'
        continue
      }
      values[key] = rawValue as never
      continue
    }

    if (typeof rawValue !== 'string') {
      errors[key] = 'Nilai harus berupa teks'
      continue
    }

    const value = rawValue.trim()
    if (key === 'siteName' && value.length < 2) {
      errors[key] = 'Nama platform minimal 2 karakter'
      continue
    }
    if (key === 'siteDescription' && value.length < 10) {
      errors[key] = 'Deskripsi minimal 10 karakter'
      continue
    }
    if (EMAIL_KEYS.has(key) && !isValidEmail(value)) {
      errors[key] = 'Format email tidak valid'
      continue
    }
    if (URL_KEYS.has(key) && !isValidOptionalUrl(value)) {
      errors[key] = 'URL harus diawali http:// atau https://'
      continue
    }
    if (value.length > 500) {
      errors[key] = 'Nilai maksimal 500 karakter'
      continue
    }

    values[key] = value as never
  }

  if (acceptedKeyCount === 0 && Object.keys(errors).length === 0) {
    errors.form = 'Tidak ada pengaturan yang dikirim'
  }

  return { values, errors }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await db.siteSetting.findMany({
    where: { key: { in: SETTING_KEYS } },
    select: { key: true, value: true },
  })

  const settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS }
  for (const row of rows) {
    if (isSiteSettingsKey(row.key)) {
      ;(settings[row.key] as SettingValue) = parseSettingValue(row.key, row.value)
    }
  }

  return settings
}

export async function updateSiteSettings(values: Partial<SiteSettings>) {
  const entries = Object.entries(values).filter(([key]) => isSiteSettingsKey(key)) as [
    SiteSettingsKey,
    SettingValue,
  ][]

  await db.$transaction(
    entries.map(([key, value]) =>
      db.siteSetting.upsert({
        where: { key },
        update: { value: serializeSettingValue(value) },
        create: { key, value: serializeSettingValue(value) },
      })
    )
  )

  return getSiteSettings()
}
