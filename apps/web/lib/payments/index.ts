import { PakasirGateway } from './pakasir'

export function getPaymentGateway() {
  return new PakasirGateway()
}

export * from './types'
