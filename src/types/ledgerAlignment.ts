/** Valori di una riga di brogliaccio; la data arriva già formattata (gg/mm/aaaa) */
export interface LedgerAlignmentValues {
  date?: string
  reason?: string
  amount?: number
  paymentMethod?: 'BANK' | 'CASH'
  bank?: string
}

/**
 * Differenza tra il documento registrato (ricevuta o pagamento) e la riga di brogliaccio che ne è nata.
 * UPDATE: la riga va aggiornata ai valori proposti; ARCHIVE: il documento è eliminato, la riga va eliminata.
 */
export interface LedgerAlignment {
  ledgerEntryId: number
  action: 'UPDATE' | 'ARCHIVE'
  current: LedgerAlignmentValues
  proposed?: LedgerAlignmentValues
}

/** Cosa fare della riga di brogliaccio: ALIGN la porta ai valori del documento (o la elimina), IGNORE la lascia com'è */
export type LedgerChoice = 'ALIGN' | 'IGNORE'
