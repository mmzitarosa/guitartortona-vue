import type { Bank } from '@/types/bank'
import type { Payment } from '@/types/payment'

export interface SourceValidationMessages {
  required: string
  bankRequired: string
}

/** Stesse regole del brogliaccio: la banca è obbligatoria con Banca e vietata con Cassa */
export const validatePaymentSource = (
  method: Payment['paymentMethod'],
  bank: Bank | undefined,
  submitted: boolean,
  messages: SourceValidationMessages,
) => ({
  method: {
    valid: !submitted || (!!method && (method === 'BANK' || !bank)),
    message: method ? '' : messages.required,
  },
  bank: {
    valid: !submitted || method !== 'BANK' || !!bank,
    message: messages.bankRequired,
  },
})
