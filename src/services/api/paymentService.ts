import apiClient from '@/services/api/apiClient'
import type { ConfirmPaymentInput, Payment, PaymentPage, PaymentSummary } from '@/types/payment'
import { formatDate, parseDate } from '@/utils/dateUtils'

type PaymentDTO = Omit<Payment, 'dueDate' | 'paymentDate' | 'invoiceDate'> & {
  dueDate?: string
  invoiceDate?: string | null
  invoiceNumber?: string | null
  invoiceStatus?: Payment['invoiceStatus'] | null
  paymentDate?: string
  invoiceId?: number | null
  supplier?: string | null
  ledgerEntryId?: number | null
  ledgerAlignment?: Payment['ledgerAlignment'] | null
}

const fromDTO = (dto: PaymentDTO): Payment => ({
  ...dto,
  invoiceId: dto.invoiceId ?? undefined,
  supplier: dto.supplier ?? undefined,
  invoiceNumber: dto.invoiceNumber ?? undefined,
  invoiceDate: parseDate(dto.invoiceDate ?? undefined),
  invoiceStatus: dto.invoiceStatus ?? undefined,
  ledgerEntryId: dto.ledgerEntryId ?? undefined,
  ledgerAlignment: dto.ledgerAlignment ?? undefined,
  dueDate: parseDate(dto.dueDate),
  paymentDate: parseDate(dto.paymentDate),
})

const toBody = (payment: Payment) => ({
  dueDate: formatDate(payment.dueDate),
  paymentMethod: payment.paymentMethod,
  bankId: payment.paymentMethod === 'BANK' ? payment.bank?.id : undefined,
  amount: payment.amount,
  description: payment.description,
  reason: payment.reason,
  paymentType: payment.paymentType,
  notes: payment.notes,
})

// Read
export async function getPayments(
  includePaid: boolean,
  page: number,
  size: number,
): Promise<PaymentPage> {
  const { data } = await apiClient.get<Omit<PaymentPage, 'content'> & { content: PaymentDTO[] }>(
    '/payments',
    { params: { includePaid, page, size } },
  )
  return { ...data, content: data.content.map(fromDTO) }
}

export async function getPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.get<PaymentDTO>(`/payment/${id}`)
  return fromDTO(data)
}

export async function getPaymentsSummary(): Promise<PaymentSummary> {
  const { data } = await apiClient.get<Omit<PaymentSummary, 'next'> & { next: PaymentDTO[] }>(
    '/payments/summary',
  )
  return { ...data, next: data.next.map(fromDTO) }
}

export async function getInvoicePayments(invoiceId: number): Promise<Payment[]> {
  const { data } = await apiClient.get<{ payments?: PaymentDTO[] }>(`/incomingInvoice/${invoiceId}`)
  return (data.payments ?? []).map(fromDTO)
}

// Create
export async function createInstallment(invoiceId: number, payment: Payment): Promise<Payment> {
  const { data } = await apiClient.post<PaymentDTO>(
    `/incomingInvoice/${invoiceId}/payment`,
    toBody(payment),
  )
  return fromDTO(data)
}

export async function createManualPayment(payment: Payment): Promise<Payment> {
  const { data } = await apiClient.post<PaymentDTO>('/payment/manual', toBody(payment))
  return fromDTO(data)
}

// Update
export async function updateInstallment(id: number, payment: Payment): Promise<Payment> {
  const { data } = await apiClient.put<PaymentDTO>(`/payment/installment/${id}`, toBody(payment))
  return fromDTO(data)
}

export async function updateManualPayment(id: number, payment: Payment): Promise<Payment> {
  const { data } = await apiClient.put<PaymentDTO>(`/payment/manual/${id}`, toBody(payment))
  return fromDTO(data)
}

export async function confirmPayment(id: number, input: ConfirmPaymentInput): Promise<Payment> {
  const { data } = await apiClient.patch<PaymentDTO>(`/payment/${id}/confirm`, {
    paymentDate: formatDate(input.paymentDate),
    paymentMethod: input.paymentMethod,
    bankId: input.paymentMethod === 'BANK' ? input.bank?.id : undefined,
    notes: input.notes,
  })
  return fromDTO(data)
}

export async function unconfirmPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.patch<PaymentDTO>(`/payment/${id}/unconfirm`)
  return fromDTO(data)
}

export async function archivePayment(id: number): Promise<void> {
  await apiClient.patch(`/payment/${id}/archive`)
}

export async function alignPaymentLedger(id: number): Promise<Payment> {
  const { data } = await apiClient.patch<PaymentDTO>(`/payment/${id}/ledger/align`)
  return fromDTO(data)
}

export async function ignorePaymentLedger(id: number): Promise<Payment> {
  const { data } = await apiClient.patch<PaymentDTO>(`/payment/${id}/ledger/ignore`)
  return fromDTO(data)
}

// Delete
export async function deletePayment(id: number): Promise<void> {
  await apiClient.delete(`/payment/${id}`)
}
