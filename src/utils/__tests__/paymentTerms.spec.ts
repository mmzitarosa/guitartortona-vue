import { describe, expect, it } from 'vitest'
import {
  buildInstallmentPlan,
  lastWorkingDayOfMonth,
  parsePaymentTerms,
  splitAmount,
} from '@/utils/paymentTerms'

describe('paymentTerms', () => {
  it('interpreta le diciture, anche libere', () => {
    expect(parsePaymentTerms('30/60/90')).toEqual([30, 60, 90])
    expect(parsePaymentTerms('30/60/90GG')).toEqual([30, 60, 90])
    expect(parsePaymentTerms('45 gg')).toEqual([45])
    expect(parsePaymentTerms('abc')).toEqual([])
  })

  it("l'ultimo giorno lavorativo salta il fine settimana", () => {
    // 31/05/2026 è domenica, 28/02/2026 è sabato
    expect(lastWorkingDayOfMonth(2026, 4).getDate()).toBe(29)
    expect(lastWorkingDayOfMonth(2026, 1).getDate()).toBe(27)
  })

  it('divide al centesimo con gli avanzi sulle prime rate', () => {
    expect(splitAmount(100, 3)).toEqual([33.34, 33.33, 33.33])
  })

  it('genera le scadenze a mese+1, +2, +3', () => {
    const plan = buildInstallmentPlan(new Date(2026, 10, 15), 100, '30/60/90')
    expect(plan.map((p) => p.dueDate.toISOString().slice(0, 7))).toEqual([
      '2026-12',
      '2027-01',
      '2027-02',
    ])
  })
})
