import { describe, expect, it } from 'vitest'
import {
  documentPermissions,
  ledgerPermissions,
  paymentPermissions,
  receiptPermissions,
  salePermissions,
} from '@/utils/permissions'

const admin = { isAdmin: true, isUser: true }
const operator = { isAdmin: false, isUser: true }
const guest = { isAdmin: false, isUser: false }

describe('documentPermissions', () => {
  it("l'operatore modifica ed elimina solo le bozze", () => {
    const draft = documentPermissions({ status: 'DRAFT' }, operator)
    expect(draft).toMatchObject({ edit: true, archive: true, confirm: true })

    for (const status of ['PENDING', 'COMPLETED'] as const) {
      const p = documentPermissions({ status }, operator)
      expect(p).toMatchObject({ edit: false, archive: false, confirm: false })
    }
  })

  it("l'admin modifica ed elimina in ogni stato, ma conferma solo le bozze", () => {
    for (const status of ['DRAFT', 'PENDING', 'COMPLETED'] as const) {
      const p = documentPermissions({ status }, admin)
      expect(p).toMatchObject({ edit: true, archive: true, confirm: status === 'DRAFT' })
    }
  })

  it("un documento eliminato è in sola lettura: solo l'admin ripristina ed elimina definitivamente", () => {
    for (const status of ['DRAFT', 'PENDING', 'COMPLETED'] as const) {
      expect(documentPermissions({ status, archived: true }, admin)).toEqual({
        edit: false,
        archive: false,
        restore: true,
        hardDelete: true,
        confirm: false,
      })
      expect(documentPermissions({ status, archived: true }, operator)).toEqual({
        edit: false,
        archive: false,
        restore: false,
        hardDelete: false,
        confirm: false,
      })
    }
  })

  it('il guest non può fare nulla', () => {
    expect(documentPermissions({ status: 'DRAFT' }, guest)).toEqual({
      edit: false,
      archive: false,
      restore: false,
      hardDelete: false,
      confirm: false,
    })
  })
})

describe('receiptPermissions', () => {
  it('registra solo se confermata e non eliminata', () => {
    expect(receiptPermissions({ status: 'PENDING' }, operator).register).toBe(true)
    expect(receiptPermissions({ status: 'DRAFT' }, operator).register).toBe(false)
    expect(receiptPermissions({ status: 'COMPLETED' }, admin).register).toBe(false)
    expect(receiptPermissions({ status: 'PENDING', archived: true }, admin).register).toBe(false)
    expect(receiptPermissions({ status: 'PENDING' }, guest).register).toBe(false)
  })

  it('stampa dalla conferma in poi, non da eliminata', () => {
    expect(receiptPermissions({ status: 'DRAFT' }, admin).print).toBe(false)
    expect(receiptPermissions({ status: 'PENDING' }, operator).print).toBe(true)
    expect(receiptPermissions({ status: 'COMPLETED' }, operator).print).toBe(true)
    expect(receiptPermissions({ status: 'COMPLETED', archived: true }, admin).print).toBe(false)
  })
})

describe('ledgerPermissions', () => {
  it("operatore e admin modificano ed eliminano qualsiasi riga, l'ospite nulla", () => {
    for (const roles of [operator, admin]) {
      expect(ledgerPermissions({}, roles)).toEqual({
        edit: true,
        archive: true,
        confirm: false,
        restore: false,
        hardDelete: false,
      })
    }
    expect(ledgerPermissions({}, guest)).toMatchObject({ edit: false, archive: false })
  })

  it("solo le righe da confermare si confermano, non se eliminate né dall'ospite", () => {
    for (const roles of [operator, admin]) {
      expect(ledgerPermissions({ status: 'PENDING' }, roles).confirm).toBe(true)
      expect(ledgerPermissions({ status: 'COMPLETED' }, roles).confirm).toBe(false)
      expect(ledgerPermissions({ status: 'PENDING', archived: true }, roles).confirm).toBe(false)
    }
    expect(ledgerPermissions({ status: 'PENDING' }, guest).confirm).toBe(false)
  })

  it("una riga eliminata è in sola lettura: solo l'admin ripristina ed elimina definitivamente", () => {
    expect(ledgerPermissions({ archived: true }, admin)).toEqual({
      edit: false,
      archive: false,
      confirm: false,
      restore: true,
      hardDelete: true,
    })
    expect(ledgerPermissions({ archived: true }, operator)).toEqual({
      edit: false,
      archive: false,
      confirm: false,
      restore: false,
      hardDelete: false,
    })
  })
})

describe('paymentPermissions', () => {
  const unpaid = { invoiceId: 1 }
  const paid = { invoiceId: 1, paymentDate: new Date() }

  it("l'operatore gestisce le rate non pagate, conferma solo con fattura completata", () => {
    expect(paymentPermissions(unpaid, operator, { status: 'DRAFT' })).toMatchObject({
      edit: true,
      confirm: false,
      remove: true,
    })
    expect(paymentPermissions(unpaid, operator, { status: 'COMPLETED' }).confirm).toBe(true)
  })

  it("le rate di una fattura confermata le gestisce solo l'admin", () => {
    expect(paymentPermissions(unpaid, operator, { status: 'COMPLETED' })).toMatchObject({
      edit: false,
      remove: false,
    })
    expect(paymentPermissions(unpaid, admin, { status: 'COMPLETED' })).toMatchObject({
      edit: true,
      remove: true,
    })
  })

  it("la scadenza manuale pagata la elimina solo l'admin", () => {
    const manualPaid = { paymentDate: new Date() }
    expect(paymentPermissions(manualPaid, operator).remove).toBe(false)
    expect(paymentPermissions(manualPaid, admin).remove).toBe(true)
  })

  it("le rate pagate le modifica e annulla solo l'admin", () => {
    expect(paymentPermissions(paid, operator)).toMatchObject({ edit: false, unconfirm: false })
    expect(paymentPermissions(paid, admin)).toMatchObject({
      edit: true,
      unconfirm: true,
      remove: false,
    })
  })

  it('niente per ospiti, archiviate e rate di fatture archiviate', () => {
    const none = { edit: false, confirm: false, unconfirm: false, remove: false }
    expect(paymentPermissions({}, guest)).toEqual(none)
    expect(paymentPermissions({ archived: true }, admin)).toEqual(none)
    expect(paymentPermissions(unpaid, admin, { archived: true })).toEqual(none)
  })
})

describe('salePermissions', () => {
  const now = new Date()
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')

  it("l'admin agisce sempre, l'operatore solo sulle vendite di oggi, l'ospite mai", () => {
    const yes = { edit: true, remove: true }
    const no = { edit: false, remove: false }
    expect(salePermissions('2020-01-01', admin)).toEqual(yes)
    expect(salePermissions(today, operator)).toEqual(yes)
    expect(salePermissions('2020-01-01', operator)).toEqual(no)
    expect(salePermissions(today, guest)).toEqual(no)
  })
})
