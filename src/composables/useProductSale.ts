import { computed, ref, watch, type Ref } from 'vue'
import { useToast } from 'primevue'
import { useI18n } from 'vue-i18n'
import { useCart } from '@/composables/useCart'
import { useForm } from '@/composables/useForm'
import { useConfirmDialogConstants, useProductSaleConstants } from '@/utils/i18nConstants'
import { formatDate, parseIsoDate } from '@/utils/dateUtils'
import { useRoles } from '@/composables/useRoles'
import { formatCurrency } from '@/utils/currencyUtils'
import { useConfirmDialog } from '@/composables/useConfirmDialog'
import {
  addProductSale,
  deleteSale,
  updateProductPrice,
  updateSale,
} from '@/services/api/productService'
import type { Product } from '@/types/product'
import type { Sale } from '@/types/sale'
import type { SaleRef, TimelineEntry } from '@/types/productTimeline'

/** Vendita diretta e aggiunta al carrello di un prodotto */
export function useProductSale(options: {
  product: Ref<Product>
  productId: () => number
  historyKey: Ref<number>
  setProduct: (product: Product) => void
  loadProduct: (id: number) => Promise<unknown>
}) {
  const { product, productId, historyKey, setProduct, loadProduct } = options
  const { t } = useI18n()

  const confirmDialog = useConfirmDialog()
  const saleConstants = useProductSaleConstants()
  const saleDialog = ref(false)
  const { salePermissions } = useRoles()
  // Voce raggruppata di cui scegliere la vendita da aprire
  const groupEntry = ref<TimelineEntry>()
  const editedDate = ref<string>()
  const canDeleteEdited = computed(() => salePermissions(editedDate.value).remove)
  const deleteConstants = useConfirmDialogConstants().deleteDialog
  // Quantità della vendita in modifica: tornano disponibili per il controllo sulla giacenza
  const editedQuantity = ref(0)
  // Con modifiche non salvate la chiusura chiede conferma
  const onSaleClose = async () => {
    if (!(await saleForm.handleClose())) return
    saleDialog.value = false
    if (saleForm.existingItem.value) resetSaleForm()
  }

  const fieldMappings = [
    {
      key: 'date',
      label: saleConstants.date.label,
      labeler: (date?: Date) => formatDate(date),
      validator: (date?: Date) => {
        if (!date) return { message: saleConstants.date.messages.required }
      },
      defaultValue: true,
    },
    {
      key: 'quantity',
      label: saleConstants.quantity.label,
      validator: (quantity?: number) => {
        if (!quantity) return { message: saleConstants.quantity.messages.required }
        else if (quantity > (product.value.stock ?? 0) + editedQuantity.value)
          return { message: saleConstants.quantity.messages.invalid }
      },
      defaultValue: true,
    },
    {
      key: 'vat',
      label: saleConstants.vat.label,
      labeler: (vat: number | undefined) => (vat ? `${vat}%` : undefined),
      defaultValue: true,
    },
    {
      key: 'receiptNumber',
      label: saleConstants.receiptNumber.label,
      validator: (receiptNumber?: string) => {
        if (receiptNumber && receiptNumber.length > 5)
          return { message: saleConstants.receiptNumber.messages.tooLong }
      },
    },
    {
      key: 'salePrice',
      label: saleConstants.price.label,
      labeler: formatCurrency,
      defaultValue: true,
    },
    { key: 'notes', label: saleConstants.notes.label },
  ]

  const saleForm = useForm<Sale, Product>({
    initialValue: {
      date: new Date(),
      quantity: 1,
      vat: 22,
    },
    group: 'saleDifferences',
    create: (item: Sale) => addProductSale(product.value.id!, item),
    update: (id: number, item: Sale) => updateSale(id, item),
    remove: async (id: number) => {
      setProduct(await deleteSale(id))
      historyKey.value++
    },
    fieldMappings,
  })

  const { add: addToCart, quantityInCart, soldTick } = useCart()
  const toast = useToast()

  // Riparte da un form pulito mantenendo il prezzo di listino del prodotto
  const resetSaleForm = () => {
    editedQuantity.value = 0
    saleForm.resetOriginal()
    saleForm.setItem({ ...saleForm.item.value, salePrice: product.value.price })
  }

  const onAddToCart = () => {
    const { quantity, salePrice, vat, notes } = saleForm.item.value
    const inCart = quantityInCart(product.value.id)
    if (!quantity || !salePrice || vat == null) {
      toast.add({ severity: 'warn', summary: saleConstants.quantity.messages.required, life: 3000 })
      return
    }
    if (quantity + inCart > (product.value.stock ?? 0)) {
      toast.add({
        severity: 'warn',
        summary: t('cart.noStock', { inCart }),
        life: 4000,
      })
      return
    }
    addToCart({
      productId: product.value.id!,
      internalCode: product.value.internalCode,
      brand: product.value.brand?.name,
      description: product.value.description,
      quantity,
      salePrice,
      vat,
      notes,
      condition: product.value.condition,
      listPrice: product.value.price,
      stock: product.value.stock ?? 0,
    })
    toast.add({ severity: 'success', summary: t('cart.added'), life: 2000 })
    resetSaleForm()
    saleDialog.value = false
  }

  // Dopo la vendita del carrello ricarico giacenza e storico
  watch(soldTick, async () => {
    await loadProduct(productId())
    historyKey.value++
  })

  // Per un prodotto nuovo venduto sopra il listino chiede se aggiornare il prezzo (l'usato lo fa l'API)
  const proposePriceUpdate = async (sold: Product, salePrice: number) => {
    const updated = await confirmDialog.require<Product>({
      header: t('priceUpdate.title'),
      message: t('priceUpdate.single', {
        from: formatCurrency(sold.price),
        to: formatCurrency(salePrice),
      }),
      icon: 'pi pi-info-circle',
      acceptLabel: t('priceUpdate.accept'),
      rejectLabel: t('priceUpdate.reject'),
      accept: () => updateProductPrice(sold.id!, salePrice),
    })
    if (updated) setProduct(updated)
  }

  // Apre la vendita di una voce dello storico per correggerla
  const openSale = (entry: TimelineEntry) => {
    if (entry.sales?.length === 1) openSaleEdit(entry, entry.sales[0])
    else groupEntry.value = entry
  }

  const openSaleEdit = (entry: TimelineEntry, sale: SaleRef) => {
    if (!salePermissions(entry.date).edit) return
    groupEntry.value = undefined
    editedQuantity.value = sale.quantity
    editedDate.value = entry.date
    saleForm.setItem({
      id: sale.id,
      date: parseIsoDate(entry.date),
      quantity: sale.quantity,
      vat: entry.vat,
      receiptNumber: sale.receiptNumber,
      salePrice: entry.price,
      notes: sale.notes,
    })
    saleDialog.value = true
  }

  // Eliminazione dall'elenco delle vendite di una voce raggruppata
  const deleteGroupedSale = (sale: SaleRef) =>
    confirmDialog
      .require<Product>({
        header: deleteConstants.title,
        message: deleteConstants.message,
        icon: deleteConstants.icon,
        acceptLabel: deleteConstants.acceptLabel,
        rejectLabel: deleteConstants.rejectLabel,
        accept: () => deleteSale(sale.id),
        toastSummary: deleteConstants.toastTitle,
        toastDetail: deleteConstants.toastMessage,
      })
      .then((updated) => {
        if (!updated) return
        setProduct(updated)
        historyKey.value++
        groupEntry.value = undefined
      })

  const onSaleDelete = async () => {
    await saleForm.handleDelete()
    if (saleForm.existingItem.value) return
    resetSaleForm()
    saleDialog.value = false
  }

  const onSaleSubmit = async () => {
    const { salePrice } = saleForm.item.value
    const listPrice = product.value.price
    const edited = saleForm.existingItem.value
    const result = await saleForm.handleSubmit()
    if (result) {
      const sold = result as Product
      setProduct(sold)
      if (
        !edited &&
        sold.condition === 'NEW' &&
        salePrice &&
        listPrice != null &&
        salePrice > listPrice
      )
        await proposePriceUpdate({ ...sold, price: listPrice }, salePrice)
      resetSaleForm()
      historyKey.value++
      saleDialog.value = false
    }
  }

  return {
    saleConstants,
    saleDialog,
    saleForm,
    onSaleClose,
    onAddToCart,
    onSaleSubmit,
    onSaleDelete,
    openSale,
    openSaleEdit,
    deleteGroupedSale,
    groupEntry,
    editedQuantity,
    canDeleteEdited,
    salePermissions,
  }
}
