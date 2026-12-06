export interface InstallmentPlan {
  dueDate: Date
  amount: number
}

/** Giorni di ogni rata da un testo libero ("30/60/90", "30/60/90GG"...), vuoto se non valido */
export function parsePaymentTerms(text?: string): number[] {
  const match = /^\s*(\d+(?:\s*\/\s*\d+)*)\s*(?:GG|G)?\s*$/i.exec(text ?? '')
  if (!match) return []
  const days = match[1].split('/').map((d) => Number(d.trim()))
  return days.every((d) => d > 0) ? days : []
}

/** Ultimo giorno lavorativo (lun-ven) del mese indicato; i festivi non sono considerati */
export function lastWorkingDayOfMonth(year: number, month: number): Date {
  const date = new Date(year, month + 1, 0)
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() - 1)
  return date
}

/** 30GG = ultimo giorno lavorativo del mese successivo alla fattura, 60GG del secondo, ecc. */
export function dueDateForTerm(invoiceDate: Date, days: number): Date {
  return lastWorkingDayOfMonth(invoiceDate.getFullYear(), invoiceDate.getMonth() + days / 30)
}

/** Divide il totale in quote al centesimo: gli avanzi vanno alle prime (100 / 3 = 33,34 + 33,33 + 33,33) */
export function splitAmount(total: number, parts: number): number[] {
  if (parts <= 0) return []
  const cents = Math.round(total * 100)
  const base = Math.floor(cents / parts)
  const extra = cents - base * parts
  return Array.from({ length: parts }, (_, i) => (base + (i < extra ? 1 : 0)) / 100)
}

export function buildInstallmentPlan(
  invoiceDate: Date,
  total: number,
  terms: string,
): InstallmentPlan[] {
  const days = parsePaymentTerms(terms)
  const amounts = splitAmount(total, days.length)
  return days.map((d, i) => ({ dueDate: dueDateForTerm(invoiceDate, d), amount: amounts[i] }))
}
