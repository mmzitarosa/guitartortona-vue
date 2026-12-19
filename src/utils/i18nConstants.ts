import type { Menu } from '@/types/menu'
import { useI18n } from 'vue-i18n'

/**
 * Layout constants using i18n
 */
export const useLayoutConstants = () => {
  const { t } = useI18n()

  return {
    search: t('layout.header.searchLabel'),
    userPrefix: t('layout.sidebar.userPrefix'),
    viewAs: t('layout.sidebar.viewAs'),
    viewAsRoles: {
      'app-admin': t('layout.sidebar.viewAsRoles.app-admin'),
      'app-user': t('layout.sidebar.viewAsRoles.app-user'),
      'app-viewer': t('layout.sidebar.viewAsRoles.app-viewer'),
    } as Record<string, string>,
    dateFormat: t('common.placeholders.dateFormat'),
  }
}

/**
 * Ledger table constants using i18n
 */
export const useLedgerTableConstants = () => {
  const { t } = useI18n()

  return {
    empty: t('ledger.list.empty'),
    loading: t('ledger.list.loading'),
    year: t('ledger.list.year'),
    columns: {
      date: t('ledger.list.columns.date'),
      invoice: t('ledger.list.columns.invoice'),
      description: t('ledger.list.columns.description'),
      bank: t('ledger.list.columns.bank'),
      paymentType: t('ledger.list.columns.paymentType'),
      status: t('ledger.list.columns.status'),
      receiptNumber: t('ledger.list.columns.receiptNumber'),
      amount: t('ledger.list.columns.amount'),
    },
    fromDate: {
      label: t('filters.fromDate.label'),
      messages: {
        required: t('common.messages.dateRequiredFrom'),
        invalid: t('common.messages.dateInvalidFrom'),
        beforeYear: t('common.messages.dateBeforeYear'),
      },
    },
    toDate: {
      label: t('filters.toDate.label'),
      messages: {
        required: t('common.messages.dateRequiredTo'),
        invalid: t('common.messages.dateInvalidTo'),
        beforeFromDate: t('common.messages.dateBeforeFromDate'),
      },
    },
    reset: {
      icon: t('buttons.reset.icon'),
    },
    print: {
      label: t('buttons.print.label'),
      icon: t('buttons.print.icon'),
    },
    search: {
      icon: t('buttons.search.icon'),
    },
    pendingFilter: {
      label: t('filters.pending.label'),
    },
    status: {
      PENDING: {
        label: t('status.ledgerPending.label'),
        icon: t('status.ledgerPending.icon'),
        severity: t('status.ledgerPending.severity'),
      },
      COMPLETED: {
        label: t('status.ledgerCompleted.label'),
        icon: t('status.ledgerCompleted.icon'),
        severity: t('status.ledgerCompleted.severity'),
      },
      ARCHIVED: {
        label: t('status.archived.label'),
        icon: t('status.archived.icon'),
        severity: t('status.archived.severity'),
      },
    } as Record<string, { label: string; icon: string; severity: string }>,
  }
}

/**
 * Ledger constants using i18n
 */
export const useLedgerEntryConstants = () => {
  const { t } = useI18n()

  return {
    card: {
      title: t('cards.newRecord.title'),
      titleExisting: t('cards.newRecord.titleExisting'),
      subtitle: t('cards.newRecord.subtitle'),
    },
    date: {
      label: t('common.labels.date'),
      messages: {
        required: t('common.messages.dateRequired'),
        invalid: t('common.messages.dateInvalid'),
      },
    },
    invoiceNumber: {
      label: t('common.labels.invoiceNumber'),
      messages: {
        tooLong: t('common.messages.invoiceNumberTooLong'),
      },
    },
    invoiceDate: {
      label: t('common.labels.invoiceDate'),
      messages: {
        invalid: t('common.messages.dateInvalid'),
      },
    },
    description: {
      label: t('common.labels.description'),
      messages: {
        required: t('common.messages.descriptionRequired'),
        tooLong: t('common.messages.descriptionTooLong'),
      },
    },
    reason: {
      label: t('common.labels.reason'),
      messages: {
        tooLong: t('common.messages.reasonTooLong'),
      },
    },
    paymentType: {
      label: t('common.labels.paymentType'),
    },
    receiptNumber: {
      label: t('common.labels.last3Digits'),
      messages: {
        tooLong: t('common.messages.receiptNumberTooLong'),
      },
    },
    paymentMethod: {
      label: t('common.labels.paymentMethod'),
    },
    bank: {
      label: t('common.labels.bank'),
      messages: {
        required: t('common.messages.bankRequired'),
      },
    },
    movementType: {
      label: t('common.labels.movementType'),
    },
    amount: {
      label: t('common.labels.amount'),
      messages: {
        required: t('common.messages.amountRequired'),
        invalid: t('common.messages.amountInvalid'),
      },
    },
    notes: {
      label: t('common.labels.notes'),
      messages: {
        tooLong: t('common.messages.notesTooLong'),
      },
    },
    close: {
      label: t('buttons.close.label'),
      icon: t('buttons.close.icon'),
    },
    cancel: {
      label: t('buttons.cancel.label'),
      icon: t('buttons.cancel.icon'),
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    save: {
      label: t('buttons.save.label'),
      icon: t('buttons.save.icon'),
    },
    update: {
      label: t('buttons.update.label'),
      icon: t('buttons.update.icon'),
    },
    delete: {
      label: t('buttons.delete.label'),
      icon: t('buttons.delete.icon'),
    },
    restore: {
      label: t('buttons.restore.label'),
      icon: t('buttons.restore.icon'),
    },
    hardDelete: {
      label: t('buttons.hardDelete.label'),
      icon: t('buttons.hardDelete.icon'),
    },
    archived: {
      message: t('cards.newRecord.archivedMessage'),
    },
    pending: {
      message: t('cards.newRecord.pendingMessage'),
    },
    receiptLink: {
      label: t('cards.newRecord.receiptLinkLabel'),
    },
    paymentLink: {
      label: t('cards.newRecord.paymentLinkLabel'),
    },
    confirm: {
      label: t('buttons.confirm.label'),
      icon: t('buttons.confirm.icon'),
    },
  }
}

/**
 * Incoming invoice constants using i18n
 */
export const useIncomingInvoiceConstants = () => {
  const { t } = useI18n()

  return {
    card: {
      title: t('cards.newInvoice.title'),
      titleExisting: t('cards.newInvoice.titleExisting'),
      subtitle: t('cards.newInvoice.subtitle'),
    },
    supplier: {
      label: t('common.labels.supplier'),
      messages: {
        required: t('common.messages.supplierRequired'),
        tooLong: t('common.messages.supplierTooLong'),
      },
    },
    date: {
      label: t('common.labels.invoiceDate'),
      messages: {
        required: t('common.messages.dateRequired'),
        invalid: t('common.messages.dateInvalid'),
      },
    },
    number: {
      label: t('common.labels.invoiceNumber'),
      messages: {
        required: t('common.messages.invoiceNumberRequired'),
        tooLong: t('common.messages.invoiceNumberTooLong'),
      },
    },
    amount: {
      label: t('common.labels.amount'),
      messages: {
        required: t('common.messages.amountTotalRequired'),
        invalid: t('common.messages.amountInvalid'),
      },
    },
    notes: {
      label: t('common.labels.notes'),
      messages: {
        tooLong: t('common.messages.notesTooLong'),
      },
    },
    vat: {
      label: t('common.labels.vat'),
      messages: {
        required: t('common.messages.vatRequired'),
        invalid: t('common.messages.vatInvalid'),
      },
    },
    close: {
      label: t('buttons.close.label'),
      icon: t('buttons.close.icon'),
    },
    cancel: {
      label: t('buttons.cancel.label'),
      icon: t('buttons.cancel.icon'),
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    confirm: {
      label: t('buttons.confirm.label'),
      icon: t('buttons.confirm.icon'),
    },
    save: {
      label: t('buttons.save.label'),
      icon: t('buttons.save.icon'),
    },
    update: {
      label: t('buttons.update.label'),
      icon: t('buttons.update.icon'),
    },
    delete: {
      label: t('buttons.delete.label'),
      icon: t('buttons.delete.icon'),
    },
    restore: {
      label: t('buttons.restore.label'),
      icon: t('buttons.restore.icon'),
    },
    hardDelete: {
      label: t('buttons.hardDelete.label'),
      icon: t('buttons.hardDelete.icon'),
    },
    archived: {
      message: t('cards.newInvoice.archivedMessage'),
    },
  }
}

/**
 * Incoming invoice - Product constants using i18n
 */
export const useIncomingInvoiceProductConstants = () => {
  const { t } = useI18n()

  return {
    fieldset: {
      legend: t('fieldset.product.legend'),
    },
    barcode: {
      label: t('common.labels.barcode'),
    },
    add: {
      label: t('buttons.add.label'),
      icon: t('buttons.add.icon'),
    },
    code: {
      label: t('common.labels.code'),
      messages: {
        tooLong: t('common.messages.codeTooLong'),
      },
    },
    internalCode: {
      label: t('common.labels.internalCode'),
    },
    category: {
      label: t('common.labels.category'),
      messages: {
        required: t('common.messages.categoryRequired'),
      },
    },
    brand: {
      label: t('common.labels.brand'),
      messages: {
        invalid: t('common.messages.brandTooLong'),
      },
    },
    description: {
      label: t('common.labels.description'),
      messages: {
        required: t('common.messages.descriptionRequired'),
        tooLong: t('common.messages.descriptionTooLong'),
      },
    },
    price: {
      label: t('common.labels.price'),
      messages: {
        invalid: t('common.messages.priceInvalid'),
      },
    },
    notes: {
      label: t('common.labels.notes'),
      messages: {
        tooLong: t('common.messages.notesTooLong'),
      },
    },
    vat: {
      label: t('common.labels.vat'),
      messages: {
        invalid: t('common.messages.vatInvalid'),
      },
    },
    purchasePrice: {
      label: t('common.labels.purchasePrice'),
      messages: {
        invalid: t('common.messages.priceInvalid'),
      },
    },
    purchaseDivider: t('common.labels.purchaseDivider'),
    saleDivider: t('common.labels.saleDivider'),
    taxedPurchasePrice: t('common.labels.taxedPurchasePrice'),
    quantity: {
      label: t('common.labels.quantity'),
      messages: {
        required: t('common.messages.quantityRequired'),
        invalid: t('common.messages.quantityInvalid'),
      },
    },
    close: {
      label: t('buttons.close.label'),
      icon: t('buttons.close.icon'),
    },
    cancel: {
      label: t('buttons.cancel.label'),
      icon: t('buttons.cancel.icon'),
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    save: {
      label: t('buttons.save.label'),
      icon: t('buttons.save.icon'),
    },
    update: {
      label: t('buttons.update.label'),
      icon: t('buttons.update.icon'),
    },
    delete: {
      label: t('buttons.delete.label'),
      icon: t('buttons.delete.icon'),
    },
  }
}

export const useProductConstants = () => {
  const { t } = useI18n()

  return {
    card: {
      title: t('cards.product.title'),
      subtitle: t('cards.product.subtitle'),
      condition: {
        NEW: t('cards.product.condition.new'),
        USED: t('cards.product.condition.used'),
      },
    },
    code: {
      label: t('common.labels.code'),
      messages: {
        tooLong: t('common.messages.codeTooLong'),
      },
    },
    internalCode: {
      label: t('common.labels.internalCode'),
    },
    usedReference: {
      label: t('usedReceipt.labels.number'),
    },
    receiptLink: {
      label: t('cards.newRecord.receiptLinkLabel'),
    },
    category: {
      label: t('common.labels.category'),
      messages: {
        required: t('common.messages.categoryRequired'),
      },
    },
    brand: {
      label: t('common.labels.brand'),
      messages: {
        invalid: t('common.messages.brandTooLong'),
      },
    },
    description: {
      label: t('common.labels.description'),
      messages: {
        required: t('common.messages.descriptionRequired'),
        tooLong: t('common.messages.descriptionTooLong'),
      },
    },
    price: {
      label: t('common.labels.price'),
      messages: {
        invalid: t('common.messages.priceInvalid'),
      },
    },
    notes: {
      label: t('common.labels.notes'),
      messages: {
        tooLong: t('common.messages.notesTooLong'),
      },
    },
    vat: {
      label: t('common.labels.vat'),
    },
    purchasePrice: {
      label: t('common.labels.purchasePrice'),
    },
    quantity: {
      label: t('common.labels.quantity'),
    },
    close: {
      label: t('buttons.close.label'),
      icon: t('buttons.close.icon'),
    },
    cancel: {
      label: t('buttons.cancel.label'),
      icon: t('buttons.cancel.icon'),
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    save: {
      label: t('buttons.save.label'),
      icon: t('buttons.save.icon'),
    },
    update: {
      label: t('buttons.update.label'),
      icon: t('buttons.update.icon'),
    },
    delete: {
      label: t('buttons.delete.label'),
      icon: t('buttons.delete.icon'),
    },
  }
}

/**
 * Products table constants using i18n
 */
export const useProductsTableConstants = () => {
  const { t } = useI18n()

  return {
    empty: t('products.list.empty'),
    loading: t('products.list.loading'),
    columns: {
      product: t('products.list.columns.product'),
      quantity: t('products.list.columns.quantity'),
      price: t('products.list.columns.price'),
    },
    filters: {
      available: t('products.list.filters.available'),
    },
  }
}

/**
 * IncomingInvoices table constants using i18n
 */
export const useIncomingInvoicesTableConstants = () => {
  const { t } = useI18n()

  return {
    empty: t('incomingInvoices.list.empty'),
    loading: t('incomingInvoices.list.loading'),
    supplierFilter: t('incomingInvoices.list.supplierFilter'),
    columns: {
      date: t('incomingInvoices.list.columns.date'),
      invoice: t('incomingInvoices.list.columns.invoice'),
      supplier: t('incomingInvoices.list.columns.supplier'),
      number: t('incomingInvoices.list.columns.number'),
      quantity: t('incomingInvoices.list.columns.quantity'),
      amount: t('incomingInvoices.list.columns.amount'),
      status: t('incomingInvoices.list.columns.status'),
    },
    draft: {
      label: t('status.draft.label'),
      icon: t('status.draft.icon'),
      severity: t('status.draft.severity'),
    },
    completed: {
      label: t('status.completed.label'),
      icon: t('status.completed.icon'),
      severity: t('status.completed.severity'),
    },
    other: {
      label: t('status.other.label'),
      icon: t('status.other.icon'),
      severity: t('status.other.severity'),
    },
    archived: {
      label: t('status.archived.label'),
      icon: t('status.archived.icon'),
      severity: t('status.archived.severity'),
    },
  }
}

/**
 * IncomingInvoiceProducts table constants using i18n
 */
export const useIncomingInvoiceProductsTableConstants = () => {
  const { t } = useI18n()

  return {
    table: {
      title: t('incomingInvoiceProducts.table.title'),
      subtitle: t('incomingInvoiceProducts.table.subtitle'),
      empty: t('incomingInvoiceProducts.table.empty'),
      loading: t('incomingInvoiceProducts.table.loading'),
      columns: {
        product: t('incomingInvoiceProducts.table.columns.product'),
        category: t('incomingInvoiceProducts.table.columns.category'),
        brand: t('incomingInvoiceProducts.table.columns.brand'),
        description: t('incomingInvoiceProducts.table.columns.description'),
        quantity: t('incomingInvoiceProducts.table.columns.quantity'),
        quantityShort: t('incomingInvoiceProducts.table.columns.quantityShort'),
        purchase: t('incomingInvoiceProducts.table.columns.purchase'),
        amount: t('incomingInvoiceProducts.table.columns.amount'),
        vat: t('incomingInvoiceProducts.table.columns.vat'),
        sale: t('incomingInvoiceProducts.table.columns.sale'),
      },
      footer: {
        total: t('incomingInvoiceProducts.table.footer.total'),
        vatExcluded: t('incomingInvoiceProducts.table.footer.vatExcluded'),
        vatIncluded: t('incomingInvoiceProducts.table.footer.vatIncluded'),
      },
    },
  }
}

export const useProductSaleConstants = () => {
  const { t } = useI18n()

  return {
    fieldset: {
      legend: t('fieldset.sale.legend'),
      editLegend: t('fieldset.sale.editLegend'),
      pickLegend: t('fieldset.sale.pickLegend'),
    },
    date: {
      label: t('common.labels.date'),
      messages: {
        required: t('common.messages.dateRequired'),
        invalid: t('common.messages.dateInvalid'),
      },
    },
    quantity: {
      label: t('common.labels.quantity'),
      messages: {
        required: t('common.messages.quantityRequired'),
        invalid: t('common.messages.quantityInvalid'),
      },
    },
    vat: {
      label: t('common.labels.vat'),
      messages: {
        invalid: t('common.messages.vatInvalid'),
      },
    },
    receiptNumber: {
      label: t('common.labels.receiptNumber'),
      messages: {
        tooLong: t('common.messages.receiptNumberTooLong'),
      },
    },
    price: {
      label: t('common.labels.price'),
      messages: {
        required: t('common.messages.priceRequired'),
        invalid: t('common.messages.priceInvalid'),
      },
    },
    notes: {
      label: t('common.labels.notes'),
      messages: {
        tooLong: t('common.messages.notesTooLong'),
      },
    },
    close: {
      label: t('buttons.close.label'),
      icon: t('buttons.close.icon'),
    },
    cancel: {
      label: t('buttons.cancel.label'),
      icon: t('buttons.cancel.icon'),
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    save: {
      label: t('buttons.sell.label'),
      icon: t('buttons.sell.icon'),
    },
    update: {
      label: t('buttons.update.label'),
      icon: t('buttons.update.icon'),
    },
  }
}

export const useStockAdjustmentConstants = () => {
  const { t } = useI18n()

  return {
    fieldset: {
      legend: t('fieldset.stockAdjustment.legend'),
    },
    currentStock: { label: t('common.labels.currentStock') },
    countedStock: {
      label: t('common.labels.countedStock'),
      messages: {
        required: t('common.messages.countedStockRequired'),
        same: t('common.messages.countedStockSame'),
      },
    },
    difference: { label: t('common.labels.difference') },
    reason: {
      label: t('common.labels.adjustmentReason'),
      messages: { required: t('common.messages.adjustmentReasonRequired') },
    },
    reset: {
      label: t('buttons.reset.label'),
      icon: t('buttons.reset.icon'),
    },
    adjust: {
      label: t('buttons.adjust.label'),
      icon: t('buttons.adjust.icon'),
    },
    confirm: {
      label: t('buttons.confirm.label'),
      icon: t('buttons.confirm.icon'),
    },
  }
}

export const useProductPrintConstants = () => {
  const { t } = useI18n()

  return {
    fieldset: {
      legend: t('fieldset.print.legend'),
    },
    quantity: {
      label: t('common.labels.quantity'),
      messages: {
        required: t('common.messages.quantityRequired'),
        invalid: t('common.messages.quantityInvalid'),
      },
    },
    print: {
      label: t('buttons.print.label'),
      icon: t('buttons.print.icon'),
    },
  }
}

export const useConfirmDialogConstants = () => {
  const { t } = useI18n()

  return {
    cancelDialog: {
      title: t('dialogs.cancel.title'),
      message: t('dialogs.cancel.message'),
      icon: t('dialogs.cancel.icon'),
      acceptLabel: t('dialogs.cancel.acceptLabel'),
      rejectLabel: t('dialogs.cancel.rejectLabel'),
      toastTitle: t('dialogs.cancel.toastTitle'),
      toastMessage: t('dialogs.cancel.toastMessage'),
    },
    resetDialog: {
      title: t('dialogs.reset.title'),
      message: t('dialogs.reset.message'),
      icon: t('dialogs.reset.icon'),
      acceptLabel: t('dialogs.reset.acceptLabel'),
      rejectLabel: t('dialogs.reset.rejectLabel'),
      toastTitle: t('dialogs.reset.toastTitle'),
      toastMessage: t('dialogs.reset.toastMessage'),
    },
    saveDialog: {
      title: t('dialogs.save.title'),
      message: t('dialogs.save.message'),
      icon: t('dialogs.save.icon'),
      acceptLabel: t('dialogs.save.acceptLabel'),
      rejectLabel: t('dialogs.save.rejectLabel'),
      toastTitle: t('dialogs.save.toastTitle'),
      toastMessage: t('dialogs.save.toastMessage'),
    },
    updateDialog: {
      title: t('dialogs.update.title'),
      message: t('dialogs.update.message'),
      icon: t('dialogs.update.icon'),
      acceptLabel: t('dialogs.update.acceptLabel'),
      rejectLabel: t('dialogs.update.rejectLabel'),
      toastTitle: t('dialogs.update.toastTitle'),
      toastMessage: t('dialogs.update.toastMessage'),
    },
    deleteDialog: {
      title: t('dialogs.delete.title'),
      message: t('dialogs.delete.message'),
      icon: t('dialogs.delete.icon'),
      acceptLabel: t('dialogs.delete.acceptLabel'),
      rejectLabel: t('dialogs.delete.rejectLabel'),
      toastTitle: t('dialogs.delete.toastTitle'),
      toastMessage: t('dialogs.delete.toastMessage'),
    },
    archiveDialog: {
      title: t('dialogs.archive.title'),
      message: t('dialogs.archive.message'),
      icon: t('dialogs.archive.icon'),
      acceptLabel: t('dialogs.archive.acceptLabel'),
      rejectLabel: t('dialogs.archive.rejectLabel'),
      toastTitle: t('dialogs.archive.toastTitle'),
      toastMessage: t('dialogs.archive.toastMessage'),
    },
    restoreDialog: {
      title: t('dialogs.restore.title'),
      message: t('dialogs.restore.message'),
      icon: t('dialogs.restore.icon'),
      acceptLabel: t('dialogs.restore.acceptLabel'),
      rejectLabel: t('dialogs.restore.rejectLabel'),
      toastTitle: t('dialogs.restore.toastTitle'),
      toastMessage: t('dialogs.restore.toastMessage'),
    },
    hardDeleteDialog: {
      title: t('dialogs.hardDelete.title'),
      message: t('dialogs.hardDelete.message'),
      confirmMessage: t('dialogs.hardDelete.confirmMessage'),
      icon: t('dialogs.hardDelete.icon'),
      firstAcceptLabel: t('dialogs.hardDelete.firstAcceptLabel'),
      acceptLabel: t('dialogs.hardDelete.acceptLabel'),
      toastTitle: t('dialogs.hardDelete.toastTitle'),
      toastMessage: t('dialogs.hardDelete.toastMessage'),
    },
    completeDialog: {
      title: t('dialogs.complete.title'),
      message: t('dialogs.complete.message'),
      icon: t('dialogs.complete.icon'),
      acceptLabel: t('dialogs.complete.acceptLabel'),
      rejectLabel: t('dialogs.complete.rejectLabel'),
      toastTitle: t('dialogs.complete.toastTitle'),
      toastMessage: t('dialogs.complete.toastMessage'),
    },
  }
}

/**
 * Used receipts (form, products, list) using i18n
 */
export const useUsedReceiptConstants = () => {
  const { t } = useI18n()

  const base = useIncomingInvoiceConstants()
  const product = useIncomingInvoiceProductConstants()

  return {
    ...base,
    card: {
      title: t('usedReceipt.card.title'),
      titleExisting: t('usedReceipt.card.titleExisting'),
      subtitle: t('usedReceipt.card.subtitle'),
    },
    archived: { message: t('usedReceipt.card.archivedMessage') },
    date: {
      label: t('usedReceipt.labels.date'),
      messages: { required: t('usedReceipt.messages.dateRequired') },
    },
    customer: {
      label: t('usedReceipt.labels.customer'),
      newLabel: t('usedReceipt.customerDialog.new'),
      editLabel: t('usedReceipt.customerDialog.edit'),
    },
    number: {
      label: t('usedReceipt.labels.number'),
      placeholder: t('usedReceipt.labels.numberPlaceholder'),
    },
    internalCode: { label: t('usedReceipt.labels.internalCode') },
    amount: { label: t('usedReceipt.labels.amount') },
    notes: {
      label: t('common.labels.notes'),
      messages: { tooLong: t('usedReceipt.messages.notesTooLong') },
    },
    confirm: { label: t('usedReceipt.confirm.label') },
    ledgerAlignment: {
      openLedger: t('usedReceipt.ledgerAlignment.openLedger'),
      review: t('usedReceipt.ledgerAlignment.review'),
      ignore: t('usedReceipt.ledgerAlignment.ignore'),
      keep: t('usedReceipt.ledgerAlignment.keep'),
      archiveRow: t('usedReceipt.ledgerAlignment.archiveRow'),
      toastTitle: t('usedReceipt.ledgerAlignment.toastTitle'),
      toast: {
        ALIGN: t('usedReceipt.ledgerAlignment.toast.ALIGN'),
        IGNORE: t('usedReceipt.ledgerAlignment.toast.IGNORE'),
      },
      notice: {
        UPDATE: t('usedReceipt.ledgerAlignment.notice.UPDATE'),
        ARCHIVE: t('usedReceipt.ledgerAlignment.notice.ARCHIVE'),
      },
      title: {
        UPDATE: t('usedReceipt.ledgerAlignment.title.UPDATE'),
        ARCHIVE: t('usedReceipt.ledgerAlignment.title.ARCHIVE'),
        DELETE: t('usedReceipt.ledgerAlignment.title.DELETE'),
      },
      message: {
        UPDATE: t('usedReceipt.ledgerAlignment.message.UPDATE'),
        ARCHIVE: t('usedReceipt.ledgerAlignment.message.ARCHIVE'),
        DELETE: t('usedReceipt.ledgerAlignment.message.DELETE'),
      },
      accept: {
        UPDATE: t('usedReceipt.ledgerAlignment.accept.UPDATE'),
        ARCHIVE: t('usedReceipt.ledgerAlignment.accept.ARCHIVE'),
        DELETE: t('usedReceipt.ledgerAlignment.accept.DELETE'),
      },
      columns: {
        field: t('usedReceipt.ledgerAlignment.columns.field'),
        current: t('usedReceipt.ledgerAlignment.columns.current'),
        proposed: t('usedReceipt.ledgerAlignment.columns.proposed'),
      },
      fields: {
        date: t('usedReceipt.ledgerAlignment.fields.date'),
        reason: t('usedReceipt.ledgerAlignment.fields.reason'),
        amount: t('usedReceipt.ledgerAlignment.fields.amount'),
      },
    },
    register: {
      label: t('usedReceipt.register.label'),
      title: t('usedReceipt.register.title'),
      message: t('usedReceipt.register.message'),
      acceptLabel: t('usedReceipt.register.acceptLabel'),
      toastTitle: t('usedReceipt.register.toastTitle'),
      toastMessage: t('usedReceipt.register.toastMessage'),
    },
    print: {
      receipt: t('usedReceipt.print.receipt'),
      label: t('usedReceipt.print.label'),
      title: t('usedReceipt.print.title'),
      receiptOption: t('usedReceipt.print.receiptOption'),
      labelsOption: t('usedReceipt.print.labelsOption'),
      printReceipt: t('usedReceipt.print.printReceipt'),
      printLabels: t('usedReceipt.print.printLabels'),
    },
    propagate: {
      title: t('usedReceipt.propagate.title'),
      message: t('usedReceipt.propagate.message'),
      acceptLabel: t('usedReceipt.propagate.acceptLabel'),
      rejectLabel: t('usedReceipt.propagate.rejectLabel'),
    },
    customerDialog: {
      newTitle: t('usedReceipt.customerDialog.newTitle'),
      editTitle: t('usedReceipt.customerDialog.editTitle'),
      hint: t('usedReceipt.customerDialog.optionalHint'),
      save: t('usedReceipt.customerDialog.save'),
      required: t('usedReceipt.messages.required'),
      tooLong: t('usedReceipt.messages.tooLong'),
      fields: {
        firstName: t('usedReceipt.labels.firstName'),
        lastName: t('usedReceipt.labels.lastName'),
        address: t('usedReceipt.labels.address'),
        zipCode: t('usedReceipt.labels.zipCode'),
        city: t('usedReceipt.labels.city'),
        province: t('usedReceipt.labels.province'),
        documentType: t('usedReceipt.labels.documentType'),
        documentNumber: t('usedReceipt.labels.documentNumber'),
        taxCode: t('usedReceipt.labels.taxCode'),
      },
    },
    product: {
      ...product,
      fieldset: { legend: t('usedReceipt.products.legend') },
      add: { label: t('usedReceipt.products.add'), icon: t('buttons.add.icon') },
      purchaseDivider: t('usedReceipt.products.purchaseDivider'),
      saleDivider: t('usedReceipt.products.saleDivider'),
      reference: {
        label: t('usedReceipt.products.columns.reference'),
        placeholder: t('usedReceipt.labels.numberPlaceholder'),
      },
    },
    table: {
      title: t('usedReceipt.products.title'),
      subtitle: t('usedReceipt.products.subtitle'),
      empty: t('usedReceipt.products.empty'),
      columns: {
        product: t('usedReceipt.products.columns.product'),
        category: t('usedReceipt.products.columns.category'),
        brand: t('usedReceipt.products.columns.brand'),
        description: t('usedReceipt.products.columns.description'),
        amount: t('usedReceipt.products.columns.amount'),
        vat: t('usedReceipt.products.columns.vat'),
        sale: t('usedReceipt.products.columns.sale'),
        number: t('usedReceipt.products.columns.number'),
      },
      total: t('usedReceipt.products.footer.total'),
    },
  }
}

/**
 * Used receipts list using i18n
 */
export const useUsedReceiptsTableConstants = () => {
  const { t } = useI18n()

  return {
    empty: t('usedReceipt.list.empty'),
    loading: t('usedReceipt.list.loading'),
    customerFilter: t('usedReceipt.list.customerFilter'),
    columns: {
      date: t('usedReceipt.list.columns.date'),
      customer: t('usedReceipt.list.columns.customer'),
      number: t('usedReceipt.list.columns.number'),
      amount: t('usedReceipt.list.columns.amount'),
      status: t('usedReceipt.list.columns.status'),
    },
    item: {
      cost: t('usedReceipt.list.items.cost'),
      saleDate: t('usedReceipt.list.items.saleDate'),
      price: t('usedReceipt.list.items.price'),
      margin: t('usedReceipt.list.items.margin'),
      vat: t('usedReceipt.list.items.vat'),
      receipt: t('usedReceipt.list.items.receipt'),
    },
    status: {
      DRAFT: {
        label: t('usedReceipt.status.draft.label'),
        icon: t('usedReceipt.status.draft.icon'),
        severity: t('usedReceipt.status.draft.severity'),
      },
      PENDING: {
        label: t('usedReceipt.status.pending.label'),
        icon: t('usedReceipt.status.pending.icon'),
        severity: t('usedReceipt.status.pending.severity'),
      },
      COMPLETED: {
        label: t('usedReceipt.status.completed.label'),
        icon: t('usedReceipt.status.completed.icon'),
        severity: t('usedReceipt.status.completed.severity'),
      },
      ARCHIVED: {
        label: t('usedReceipt.status.archived.label'),
        icon: t('usedReceipt.status.archived.icon'),
        severity: t('usedReceipt.status.archived.severity'),
      },
    },
  }
}

/**
 * Product condition (new / used) using i18n
 */
export const useConditionConstants = () => {
  const { t } = useI18n()

  return {
    column: t('condition.column'),
    options: [
      {
        value: 'NEW',
        label: t('condition.new'),
        icon: t('condition.newIcon'),
        severity: 'success',
      },
      {
        value: 'USED',
        label: t('condition.used'),
        icon: t('condition.usedIcon'),
        severity: 'warn',
      },
    ] as { value: 'NEW' | 'USED'; label: string; icon: string; severity: string }[],
  }
}

/**
 * Payments (scadenziario, rate di fattura, scadenze manuali) constants using i18n
 */
export const usePaymentConstants = () => {
  const { t } = useI18n()
  const statusOf = (status: string) => ({
    label: t(`payments.status.${status}.label`),
    icon: t(`payments.status.${status}.icon`),
    severity: t(`payments.status.${status}.severity`),
  })

  return {
    list: {
      title: t('payments.list.title'),
      subtitle: t('payments.list.subtitle'),
      empty: t('payments.list.empty'),
      loading: t('payments.list.loading'),
      unpaidOnly: t('payments.list.unpaidOnly'),
      manual: t('payments.list.manual'),
      columns: {
        dueDate: t('payments.list.columns.dueDate'),
        invoice: t('payments.list.columns.invoice'),
        supplier: t('payments.list.columns.supplier'),
        bank: t('payments.list.columns.bank'),
        amount: t('payments.list.columns.amount'),
        status: t('payments.list.columns.status'),
      },
    },
    status: {
      TO_PAY: statusOf('TO_PAY'),
      DUE_SOON: statusOf('DUE_SOON'),
      OVERDUE: statusOf('OVERDUE'),
      PAID: statusOf('PAID'),
    } as Record<string, { label: string; icon: string; severity: string }>,
    generate: {
      title: t('payments.generate.title'),
      terms: t('payments.generate.terms'),
      termsHint: t('payments.generate.termsHint'),
      invalidTerms: t('payments.generate.invalidTerms'),
      confirm: t('payments.generate.confirm'),
    },
    invoice: {
      title: t('payments.invoice.title'),
      subtitle: t('payments.invoice.subtitle'),
      add: t('payments.invoice.add'),
      legend: t('payments.invoice.legend'),
      generate: t('payments.invoice.generate'),
      sumWarning: (sum: string, total: string) => t('payments.invoice.sumWarning', { sum, total }),
      columns: {
        dueDate: t('payments.invoice.columns.dueDate'),
        method: t('payments.invoice.columns.method'),
        amount: t('payments.invoice.columns.amount'),
        status: t('payments.invoice.columns.status'),
      },
    },
    ledgerAlignment: {
      openLedger: t('payments.ledgerAlignment.openLedger'),
      review: t('payments.ledgerAlignment.review'),
      ignore: t('payments.ledgerAlignment.ignore'),
      keep: t('payments.ledgerAlignment.keep'),
      archiveRow: '',
      toastTitle: t('payments.ledgerAlignment.toastTitle'),
      toast: {
        ALIGN: t('payments.ledgerAlignment.toast.ALIGN'),
        IGNORE: t('payments.ledgerAlignment.toast.IGNORE'),
      },
      notice: { UPDATE: t('payments.ledgerAlignment.notice.UPDATE') },
      title: { UPDATE: t('payments.ledgerAlignment.title.UPDATE') },
      message: { UPDATE: t('payments.ledgerAlignment.message.UPDATE') },
      accept: { UPDATE: t('payments.ledgerAlignment.accept.UPDATE') },
      columns: {
        field: t('payments.ledgerAlignment.columns.field'),
        current: t('payments.ledgerAlignment.columns.current'),
        proposed: t('payments.ledgerAlignment.columns.proposed'),
      },
      fields: {
        date: t('payments.ledgerAlignment.fields.date'),
        paymentMethod: t('payments.ledgerAlignment.fields.paymentMethod'),
        bank: t('payments.ledgerAlignment.fields.bank'),
        amount: t('payments.ledgerAlignment.fields.amount'),
      },
    },
    form: {
      titleInstallment: t('payments.form.titleInstallment'),
      titleInstallmentNew: t('payments.form.titleInstallmentNew'),
      titleManual: t('payments.form.titleManual'),
      titleManualNew: t('payments.form.titleManualNew'),
      dueDate: t('payments.form.dueDate'),
      paymentDate: t('payments.form.paymentDate'),
      description: t('payments.form.description'),
      reason: t('payments.form.reason'),
      bank: t('payments.form.bank'),
      amount: t('payments.form.amount'),
      notes: t('payments.form.notes'),
      invoiceLink: t('payments.form.invoiceLink'),
      required: t('payments.form.required'),
      bankRequired: t('payments.form.bankRequired'),
      amountInvalid: t('payments.form.amountInvalid'),
      paymentType: t('payments.form.paymentType'),
    },
    actions: {
      confirm: t('payments.actions.confirm'),
      unconfirm: t('payments.actions.unconfirm'),
      remove: t('payments.actions.delete'),
    },
    confirmDialog: {
      title: t('payments.confirmDialog.title'),
      preview: t('payments.confirmDialog.preview'),
      ledgerDate: t('payments.confirmDialog.ledgerDate'),
      ledgerDescription: t('payments.confirmDialog.ledgerDescription'),
      ledgerReason: t('payments.confirmDialog.ledgerReason'),
      ledgerBank: t('payments.confirmDialog.ledgerBank'),
      ledgerType: t('payments.confirmDialog.ledgerType'),
      ledgerAmount: t('payments.confirmDialog.ledgerAmount'),
      ledgerStatus: t('payments.confirmDialog.ledgerStatus'),
      balanceAuto: t('payments.confirmDialog.balanceAuto'),
      statusPending: t('payments.confirmDialog.statusPending'),
      statusCompleted: t('payments.confirmDialog.statusCompleted'),
      accept: t('payments.confirmDialog.accept'),
      success: t('payments.confirmDialog.success'),
    },
    dialogs: {
      unconfirm: {
        title: t('payments.dialogs.unconfirm.title'),
        message: t('payments.dialogs.unconfirm.message'),
        accept: t('payments.dialogs.unconfirm.accept'),
        toast: t('payments.dialogs.unconfirm.toast'),
      },
      delete: {
        title: t('payments.dialogs.delete.title'),
        message: t('payments.dialogs.delete.message'),
        accept: t('payments.dialogs.delete.accept'),
        toast: t('payments.dialogs.delete.toast'),
      },
      archive: {
        title: t('payments.dialogs.archive.title'),
        message: t('payments.dialogs.archive.message'),
        accept: t('payments.dialogs.archive.accept'),
        toast: t('payments.dialogs.archive.toast'),
      },
      saved: t('payments.dialogs.saved'),
    },
    summary: {
      title: t('payments.summary.title'),
      empty: t('payments.summary.empty'),
      overdue: t('payments.summary.overdue'),
      dueSoon: t('payments.summary.dueSoon'),
      next: t('payments.summary.next'),
      all: t('payments.summary.all'),
    },
  }
}

/**
 * Sidebar items using i18n
 */
export const useSidebarItems = (): Menu[] => {
  const { t } = useI18n()

  return [
    {
      label: t('navigation.sections.incomingInvoices'),
      items: [
        {
          label: t('navigation.items.insertInvoice'),
          icon: 'pi pi-file-plus',
          route: '/incomingInvoice',
        },
        {
          label: t('navigation.items.invoiceList'),
          icon: 'pi pi-list',
          route: '/incomingInvoices',
        },
      ],
    },
    {
      label: t('navigation.sections.used'),
      items: [
        {
          label: t('navigation.items.newReceipt'),
          icon: 'pi pi-plus',
          route: '/usedReceipt',
        },
        {
          label: t('navigation.items.usedRegister'),
          icon: 'pi pi-list',
          route: '/usedReceipts',
        },
      ],
    },
    {
      label: t('navigation.sections.products'),
      items: [
        {
          label: t('navigation.items.insertProduct'),
          icon: 'pi pi-plus',
          route: '/product',
          disabled: true,
        },
        {
          label: t('navigation.items.inventory'),
          icon: 'pi pi-table',
          route: '/products',
        },
      ],
    },
    {
      label: t('navigation.sections.ledger'),
      items: [
        {
          label: t('navigation.items.insertRecord'),
          icon: 'pi pi-plus',
          route: '/ledgerEntry',
        },
        {
          label: t('navigation.items.ledger'),
          icon: 'pi pi-table',
          route: '/ledger',
        },
        {
          label: t('navigation.items.payments'),
          icon: 'pi pi-calendar',
          route: '/payments',
        },
      ],
    },
    {
      label: t('navigation.sections.admin'),
      items: [
        {
          label: t('navigation.items.audit'),
          icon: 'pi pi-history',
          route: '/audit',
        },
        {
          label: t('navigation.items.customers'),
          icon: 'pi pi-users',
          route: '/customers',
        },
      ],
    },
  ]
}
