import apiClient from '@/services/api/apiClient'
import type { IncomingInvoice, IncomingInvoiceLight } from '@/types/incomingInvoice'
import type { IncomingInvoiceProduct } from '@/types/incomingInvoiceProduct'
import { formatDate, parseDate } from '@/utils/dateUtils'

type IncomingInvoiceDTO = Omit<IncomingInvoice, 'date'> & { date?: string; payments?: unknown }

// I pagamenti si gestiscono a parte (paymentService): non fanno parte del modulo della fattura
const fromDTO = (dto: IncomingInvoiceDTO): IncomingInvoice => {
  const invoice = { ...dto, date: parseDate(dto.date) }
  delete invoice.payments
  return invoice
}

//Create
export async function createIncomingInvoice(
  incomingInvoice: IncomingInvoice,
): Promise<IncomingInvoice> {
  const { data } = await apiClient.post<IncomingInvoiceDTO>('/incomingInvoice', {
    ...incomingInvoice,
    date: formatDate(incomingInvoice.date),
  })
  return fromDTO(data)
}

//Read
export async function getAllIncomingInvoices(): Promise<IncomingInvoiceLight[]> {
  const { data } = await apiClient.get<IncomingInvoiceLight[]>(`/incomingInvoices`)
  return data
}

export async function getArchivedIncomingInvoices(): Promise<IncomingInvoiceLight[]> {
  const { data } = await apiClient.get<IncomingInvoiceLight[]>(`/archive/incomingInvoices`)
  return data
}

export async function getIncomingInvoiceDetail(id: number): Promise<IncomingInvoice> {
  const { data } = await apiClient.get<IncomingInvoiceDTO>(`/incomingInvoice/${id}`)
  return fromDTO(data)
}

//Update
export async function updateIncomingInvoice(
  id: number,
  incomingInvoice: IncomingInvoice,
): Promise<IncomingInvoice> {
  const { data } = await apiClient.put<IncomingInvoiceDTO>(`/incomingInvoice/${id}`, {
    ...incomingInvoice,
    date: formatDate(incomingInvoice.date),
  })
  return fromDTO(data)
}

export async function completeIncomingInvoice(id: number): Promise<IncomingInvoice> {
  const { data } = await apiClient.patch<IncomingInvoiceDTO>(`/incomingInvoice/${id}/complete`)
  return fromDTO(data)
}

export async function restoreIncomingInvoice(id: number): Promise<IncomingInvoice> {
  const { data } = await apiClient.patch<IncomingInvoiceDTO>(`/incomingInvoice/${id}/restore`)
  return fromDTO(data)
}

//Archive (eliminazione apparente)
export async function archiveIncomingInvoice(id: number): Promise<void> {
  await apiClient.patch(`/incomingInvoice/${id}/archive`)
}

//Delete (fisica, solo admin e solo se già archiviata)
export async function deleteIncomingInvoice(id: number): Promise<void> {
  await apiClient.delete(`/incomingInvoice/${id}`)
}

//Others
//Create
export async function addProductToIncomingInvoice(
  invoiceId: number,
  incomingInvoiceProduct: IncomingInvoiceProduct,
): Promise<IncomingInvoice> {
  const { data } = await apiClient.post<IncomingInvoiceDTO>(
    `/incomingInvoice/${invoiceId}/product`,
    incomingInvoiceProduct,
  )
  return fromDTO(data)
}

//Update
export async function updateProductInIncomingInvoice(
  invoiceId: number,
  id: number,
  incomingInvoiceProduct: IncomingInvoiceProduct,
): Promise<IncomingInvoice> {
  const { data } = await apiClient.put<IncomingInvoiceDTO>(
    `/incomingInvoice/${invoiceId}/product/${id}`,
    incomingInvoiceProduct,
  )
  return fromDTO(data)
}

//Delete
export async function deleteProductFromIncomingInvoice(
  invoiceId: number,
  id: number,
): Promise<void> {
  await apiClient.delete(`/incomingInvoice/${invoiceId}/product/${id}`)
}
