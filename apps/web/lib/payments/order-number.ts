import { nanoid } from 'nanoid'

export function createOrderNumber(prefix = 'LMS') {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  return `${prefix}-${date}-${nanoid(10).toUpperCase()}`
}
