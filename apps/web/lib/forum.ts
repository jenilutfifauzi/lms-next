import { db } from '@/lib/db'

/**
 * Generate unique slug dari title
 * "Bagaimana cara kerja?" → "bagaimana-cara-kerja-1718500000000"
 */
export function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 60)
  return `${base}-${Date.now()}`
}

/**
 * Ambil initial huruf pertama nama untuk avatar
 */
export function getInitial(name: string | null | undefined): string {
  if (!name) return '?'
  return name.charAt(0).toUpperCase()
}

/**
 * Label & warna per kategori forum
 */
export const CATEGORY_CONFIG = {
  GENERAL: { label: 'Umum', color: 'bg-slate-100 text-slate-700' },
  QUESTION: { label: 'Pertanyaan', color: 'bg-blue-100 text-blue-700' },
  DISCUSSION: { label: 'Diskusi', color: 'bg-green-100 text-green-700' },
  ANNOUNCEMENT: { label: 'Pengumuman', color: 'bg-orange-100 text-orange-700' },
} as const

export type ForumCategoryKey = keyof typeof CATEGORY_CONFIG
