import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import {
  getSiteSettings,
  updateSiteSettings,
  validateSiteSettingsInput,
} from '@/lib/settings'

async function getAdminAuthError() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  return null
}

export async function GET() {
  const authError = await getAdminAuthError()
  if (authError) return authError

  const settings = await getSiteSettings()
  return NextResponse.json({ settings })
}

export async function PATCH(req: NextRequest) {
  const authError = await getAdminAuthError()
  if (authError) return authError

  const body = await req.json().catch(() => null)
  const { values, errors } = validateSiteSettingsInput(body)

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'Validasi gagal', errors }, { status: 400 })
  }

  const settings = await updateSiteSettings(values)
  return NextResponse.json({ settings })
}
