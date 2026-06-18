export type CheckoutRequest = {
  order: { orderNumber: string; amount: number }
  origin: string
  redirectPath?: string
}

export type CheckoutResponse = {
  provider: 'PAKASIR'
  checkoutUrl: string
  expiresAt?: Date
  providerPayload?: Record<string, unknown>
}

export type ProviderStatus = 'pending' | 'paid' | 'cancelled' | 'expired' | 'failed' | 'unknown'

export type TransactionDetail = {
  provider: 'PAKASIR'
  project: string
  orderId: string
  amount: number
  status: ProviderStatus
  paymentMethod?: string
  completedAt?: Date
  raw: Record<string, unknown>
}

export type VerificationResult =
  | {
      ok: true
      detail: TransactionDetail
    }
  | {
      ok: false
      reason: string
      detail?: TransactionDetail
    }

export type PaymentGateway = {
  createCheckout(input: CheckoutRequest): Promise<CheckoutResponse>
  getTransactionDetail(orderNumber: string, amount: number): Promise<TransactionDetail | null>
  verifyPaidTransaction(orderNumber: string, amount: number): Promise<VerificationResult>
}
