export type TimelineEntryType =
  | 'SALE'
  | 'PURCHASE'
  | 'PURCHASE_CHANGE'
  | 'PRODUCT_CHANGE'
  | 'PRODUCT_CREATED'
  | 'STOCK_ADJUSTMENT'

export interface TimelineFieldChange {
  field: string
  oldValue?: string
  newValue?: string
}

export interface SaleRef {
  id: number
  quantity: number
  receiptNumber?: string
  notes?: string
}

export interface TimelineEntry {
  type: TimelineEntryType
  /** yyyy-MM-dd */
  date: string
  /** ISO date-time dell'ultima modifica */
  at?: string
  users?: string
  quantity?: number
  previousStock?: number
  countedStock?: number
  price?: number
  vat?: number
  previousPrice?: number
  previousVat?: number
  notes?: string
  status?: string
  invoiceId?: number
  invoiceNumber?: string
  supplier?: string
  receiptId?: number
  receiptNumber?: string
  /** Vendite della voce, più d'una se raggruppate (solo per chi vede i prezzi) */
  sales?: SaleRef[]
  /** Campi poi sovrascritti da una modifica successiva */
  superseded?: string[]
  changes?: TimelineFieldChange[]
}

export interface ProductTimeline {
  purchased: number
  sold: number
  entries: TimelineEntry[]
}
