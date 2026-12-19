import type { Bank } from '@/types/bank'
import type { LedgerAlignment } from '@/types/ledgerAlignment'

export type PaymentStatus = 'TO_PAY' | 'DUE_SOON' | 'OVERDUE' | 'PAID'

export interface Payment {
  id?: number
  /** Fattura della rata; assente per le scadenze manuali */
  invoiceId?: number
  description?: string
  /** Fornitore della fattura (solo rate) */
  supplier?: string
  invoiceNumber?: string
  invoiceDate?: Date
  invoiceStatus?: 'DRAFT' | 'PENDING' | 'COMPLETED'
  dueDate?: Date
  paymentDate?: Date
  paymentMethod?: 'BANK' | 'CASH'
  bank?: Bank
  amount?: number
  reason?: string
  paymentType?: 'DEPOSIT' | 'BALANCE'
  notes?: string
  status?: PaymentStatus
  archived?: boolean
  ledgerEntryId?: number
  /** Differenza con la riga di brogliaccio generata (solo admin) */
  ledgerAlignment?: LedgerAlignment
}

export interface PaymentPage {
  content: Payment[]
  totalElements: number
  page: number
  size: number
}

export interface PaymentSummary {
  overdueCount: number
  overdueAmount: number
  dueSoonCount: number
  dueSoonAmount: number
  next: Payment[]
}

export interface ConfirmPaymentInput {
  paymentDate?: Date
  paymentMethod?: 'BANK' | 'CASH'
  bank?: Bank
  notes?: string
}

export const isManualPayment = (payment: Payment): boolean => payment.invoiceId === undefined
