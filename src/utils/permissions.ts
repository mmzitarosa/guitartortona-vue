/**
 * Matrice dei permessi per fatture e ricevute dell'usato, in base a stato e ruolo.
 * Il controllo reale resta sull'API: qui si adatta solo l'interfaccia.
 */

export type DocumentStatus = 'DRAFT' | 'PENDING' | 'COMPLETED'

export interface Roles {
  /** Admin: può tutto */
  isAdmin: boolean
  /** Operatore o admin */
  isUser: boolean
}

export interface DocumentLike {
  status?: DocumentStatus
  archived?: boolean
}

export interface DocumentPermissions {
  /** Modificare il documento e le sue righe */
  edit: boolean
  /** Eliminare (archiviare) */
  archive: boolean
  /** Ripristinare un documento eliminato */
  restore: boolean
  /** Eliminare definitivamente */
  hardDelete: boolean
  /** Confermare una bozza */
  confirm: boolean
}

export interface ReceiptPermissions extends DocumentPermissions {
  /** Registrare una ricevuta confermata (assegna il numero) */
  register: boolean
  /** Stampare, dalla conferma in poi */
  print: boolean
}

/**
 * Un documento eliminato è in sola lettura: si può solo ripristinare o eliminare definitivamente (admin).
 * Altrimenti l'operatore agisce sulle bozze, l'admin su tutto.
 */
export function documentPermissions(doc: DocumentLike, roles: Roles): DocumentPermissions {
  if (doc.archived) {
    return {
      edit: false,
      archive: false,
      restore: roles.isAdmin,
      hardDelete: roles.isAdmin,
      confirm: false,
    }
  }
  const editable = roles.isUser && (doc.status === 'DRAFT' || roles.isAdmin)
  return {
    edit: editable,
    archive: editable,
    restore: false,
    hardDelete: false,
    confirm: roles.isUser && doc.status === 'DRAFT',
  }
}

export function receiptPermissions(doc: DocumentLike, roles: Roles): ReceiptPermissions {
  const base = documentPermissions(doc, roles)
  return {
    ...base,
    register: roles.isUser && !doc.archived && doc.status === 'PENDING',
    print: !doc.archived && (doc.status === 'PENDING' || doc.status === 'COMPLETED'),
  }
}

export interface LedgerPermissions {
  /** Modificare la riga */
  edit: boolean
  /** Eliminare (archiviare), qualsiasi riga e stato */
  archive: boolean
  /** Confermare una riga da confermare (PENDING) */
  confirm: boolean
  /** Ripristinare una riga eliminata */
  restore: boolean
  /** Eliminare definitivamente */
  hardDelete: boolean
}

/**
 * Brogliaccio: operatore e admin modificano ed eliminano qualsiasi riga, a prescindere dallo stato.
 * Una riga eliminata è in sola lettura, visibile solo all'admin, che può ripristinarla o cancellarla.
 */
export function ledgerPermissions(
  entry: { archived?: boolean; status?: string },
  roles: Roles,
): LedgerPermissions {
  if (entry.archived) {
    return {
      edit: false,
      archive: false,
      confirm: false,
      restore: roles.isAdmin,
      hardDelete: roles.isAdmin,
    }
  }
  return {
    edit: roles.isUser,
    archive: roles.isUser,
    confirm: roles.isUser && entry.status === 'PENDING',
    restore: false,
    hardDelete: false,
  }
}

export interface PaymentPermissions {
  /** Modificare la scadenza */
  edit: boolean
  /** Confermare il pagamento */
  confirm: boolean
  /** Annullare un pagamento confermato */
  unconfirm: boolean
  /** Eliminare: la rata non pagata o la scadenza manuale (che viene archiviata) */
  remove: boolean
}

/**
 * Scadenze: le rate seguono la fattura (eliminata = sola lettura, confermarle richiede la fattura confermata).
 * Una scadenza pagata si modifica e si annulla solo da admin; le rate di una fattura confermata le gestisce solo l'admin.
 */
export function paymentPermissions(
  payment: { archived?: boolean; paymentDate?: Date; invoiceId?: number },
  roles: Roles,
  invoice?: { archived?: boolean; status?: DocumentStatus },
): PaymentPermissions {
  const none = { edit: false, confirm: false, unconfirm: false, remove: false }
  const manual = payment.invoiceId === undefined
  if (!roles.isUser || payment.archived || (!manual && invoice?.archived)) return none
  const paid = !!payment.paymentDate
  const installmentsOpen = manual || roles.isAdmin || invoice?.status === 'DRAFT'
  return {
    edit: installmentsOpen && (paid ? roles.isAdmin : true),
    confirm: !paid && (manual || invoice?.status === 'COMPLETED'),
    unconfirm: paid && roles.isAdmin,
    remove: installmentsOpen && (!paid || (manual && roles.isAdmin)),
  }
}

export interface SalePermissions {
  /** Modificare la vendita */
  edit: boolean
  /** Eliminare la vendita */
  remove: boolean
}

const todayIso = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Vendita nello storico prodotto: l'admin agisce sempre, l'operatore solo sulle vendite di oggi (data yyyy-MM-dd). */
export function salePermissions(saleDate: string | undefined, roles: Roles): SalePermissions {
  const allowed = roles.isAdmin || (roles.isUser && saleDate === todayIso())
  return { edit: allowed, remove: allowed }
}
