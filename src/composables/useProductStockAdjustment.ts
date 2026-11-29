import { ref, type Ref } from 'vue'
import { useForm } from '@/composables/useForm'
import { useStockAdjustmentConstants } from '@/utils/i18nConstants'
import { adjustProductStock } from '@/services/api/productService'
import type { Product } from '@/types/product'
import type { StockAdjustment } from '@/types/stockAdjustment'

/** Rettifica della giacenza di un prodotto */
export function useProductStockAdjustment(options: {
  product: Ref<Product>
  historyKey: Ref<number>
  setProduct: (product: Product) => void
}) {
  const { product, historyKey, setProduct } = options

  const adjustConstants = useStockAdjustmentConstants()
  const adjustDialog = ref(false)

  const adjustForm = useForm<StockAdjustment, Product>({
    group: 'stockAdjustmentDifferences',
    create: (item: StockAdjustment) => adjustProductStock(product.value.id!, item),
    fieldMappings: [
      {
        key: 'countedStock',
        label: adjustConstants.countedStock.label,
        validator: (counted?: number) => {
          if (counted == null) return { message: adjustConstants.countedStock.messages.required }
          if (counted === (product.value.stock ?? 0))
            return { message: adjustConstants.countedStock.messages.same }
        },
      },
      {
        key: 'reason',
        label: adjustConstants.reason.label,
        validator: (reason?: string) => {
          if (!reason?.trim()) return { message: adjustConstants.reason.messages.required }
        },
      },
    ],
  })

  // Parte dalla giacenza attuale: la rettifica è la differenza con la quantità contata
  const resetAdjustForm = () => {
    adjustForm.resetOriginal()
    adjustForm.setItem({ countedStock: product.value.stock ?? 0 })
  }

  const openAdjustment = () => {
    resetAdjustForm()
    adjustDialog.value = true
  }

  const onAdjustClose = async () => {
    if (await adjustForm.handleClose()) adjustDialog.value = false
  }

  const onAdjustSubmit = async () => {
    const result = await adjustForm.handleSubmit()
    if (result) {
      setProduct(result as Product)
      historyKey.value++
      adjustDialog.value = false
    }
  }

  return {
    adjustConstants,
    adjustDialog,
    adjustForm,
    openAdjustment,
    onAdjustClose,
    onAdjustSubmit,
  }
}
