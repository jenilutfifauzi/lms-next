import type {
  CheckoutRequest,
  CheckoutResponse,
  PaymentGateway,
  ProviderStatus,
  TransactionDetail,
  VerificationResult,
} from './types'

const PAKASIR_BASE_URL = 'https://app.pakasir.com'

function getRequiredEnv(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not configured`)
  return value
}

function getProjectSlug() {
  return getRequiredEnv('PAKASIR_SLUG')
}

function getApiKey() {
  return getRequiredEnv('PAKASIR_API_KEY')
}

function normalizeStatus(status: unknown): ProviderStatus {
  const value = String(status ?? '').toLowerCase()
  if (value === 'completed' || value === 'paid' || value === 'success') return 'paid'
  if (value === 'pending' || value === 'process') return 'pending'
  if (value === 'cancelled' || value === 'canceled') return 'cancelled'
  if (value === 'expired') return 'expired'
  if (value === 'failed' || value === 'failure') return 'failed'
  return 'unknown'
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function mapTransaction(raw: Record<string, unknown>): TransactionDetail | null {
  const transaction = asRecord(raw.transaction ?? raw.payment ?? raw)
  const project = transaction.project
  const orderId = transaction.order_id
  const amount = transaction.amount

  if (typeof project !== 'string' || typeof orderId !== 'string') return null
  const numericAmount = typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(numericAmount)) return null

  return {
    provider: 'PAKASIR',
    project,
    orderId,
    amount: numericAmount,
    status: normalizeStatus(transaction.status),
    paymentMethod:
      typeof transaction.payment_method === 'string'
        ? transaction.payment_method
        : undefined,
    completedAt: parseDate(transaction.completed_at),
    raw,
  }
}

export class PakasirGateway implements PaymentGateway {
  async createCheckout(input: CheckoutRequest): Promise<CheckoutResponse> {
    const slug = getProjectSlug()
    const redirectUrl = new URL(input.redirectPath ?? `/orders/${input.order.orderNumber}`, input.origin)
    const url = new URL(`/pay/${encodeURIComponent(slug)}/${input.order.amount}`, PAKASIR_BASE_URL)
    url.searchParams.set('order_id', input.order.orderNumber)
    url.searchParams.set('redirect', redirectUrl.toString())
    if (process.env.PAKASIR_QRIS_ONLY !== '0') url.searchParams.set('qris_only', '1')

    return {
      provider: 'PAKASIR',
      checkoutUrl: url.toString(),
      providerPayload: {
        mode: 'url_redirect',
        qrisOnly: process.env.PAKASIR_QRIS_ONLY !== '0',
      },
    }
  }

  async getTransactionDetail(orderNumber: string, amount: number) {
    const slug = getProjectSlug()
    const apiKey = getApiKey()
    const url = new URL('/api/transactiondetail', PAKASIR_BASE_URL)
    url.searchParams.set('project', slug)
    url.searchParams.set('amount', String(amount))
    url.searchParams.set('order_id', orderNumber)
    url.searchParams.set('api_key', apiKey)

    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })

    if (response.status === 404) return null
    if (!response.ok) {
      throw new Error(`Pakasir transactiondetail failed: ${response.status}`)
    }

    const raw = (await response.json()) as Record<string, unknown>
    return mapTransaction(raw)
  }

  async verifyPaidTransaction(orderNumber: string, amount: number): Promise<VerificationResult> {
    const slug = getProjectSlug()
    const detail = await this.getTransactionDetail(orderNumber, amount)
    if (!detail) return { ok: false, reason: 'Transaction not found' }
    if (detail.project !== slug) return { ok: false, reason: 'Project mismatch', detail }
    if (detail.orderId !== orderNumber) return { ok: false, reason: 'Order ID mismatch', detail }
    if (detail.amount !== amount) return { ok: false, reason: 'Amount mismatch', detail }
    if (detail.status !== 'paid') return { ok: false, reason: `Transaction is ${detail.status}`, detail }
    return { ok: true, detail }
  }
}
