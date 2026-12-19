<template>
  <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_17rem] gap-4 items-start">
    <Card class="lg:col-start-1">
      <template #title>
        <div class="flex flex-wrap items-start justify-between gap-2">
          <span>{{ constants.card.title + condition }}</span>
          <AdminOnlyIcon v-if="product.adminOnly" class="order-last ml-auto" />
          <Button
            v-if="product.usedReceiptId && canEdit"
            type="button"
            size="small"
            text
            icon="pi pi-file"
            :label="constants.receiptLink.label"
            @click="openReceipt"
          />
        </div>
      </template>
      <template #subtitle>{{ constants.card.subtitle + condition }}</template>
      <template #content>
        <ProgressBar
          :mode="formLoading ? 'indeterminate' : 'determinate'"
          class="mt-2 bg-gre"
          style="height: 1px"
        ></ProgressBar>

        <div class="grid gap-4 w-full mt-6">
          <!-- Prima riga: codice e codice interno-->
          <div class="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 col-span-full">
            <InputTextField
              v-if="product.condition === 'USED'"
              v-model="product.usedReference"
              inputId="usedReference"
              :label="constants.usedReference.label"
              readonly
            />
            <InputTextField
              v-else
              v-model="product.code"
              inputId="code"
              :label="constants.code.label"
              readonly
            />

            <InputTextField
              v-model="product.internalCode"
              inputId="internalCode"
              :label="constants.internalCode.label"
              readonly
            />
          </div>

          <!-- Seconda riga: categoria e marca -->
          <div class="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 col-span-full">
            <SelectField
              v-model="product.category"
              inputId="category"
              optionId="id"
              optionLabel="name"
              :options="categories"
              :optionDepth="getCategoryDepth"
              :label="constants.category.label"
              :readonly
              showClear
              :loading="categoriesLoading"
            />

            <SelectField
              v-model="product.brand"
              inputId="brand"
              optionId="id"
              optionLabel="name"
              :options="brands"
              editable
              showClear
              :label="constants.brand.label"
              :readonly
              :loading="brandsLoading"
              :formatter="brandFormatter"
            />
          </div>

          <!-- Terza riga: descrizione -->
          <div class="col-span-full">
            <TextAreaField
              v-model="product.description"
              inputId="description"
              :rows="2"
              :label="constants.description.label"
              :readonly
            />
          </div>

          <!-- Quarta riga: quantità prezzo vendita -->
          <div
            class="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 col-span-full items-center"
          >
            <InputTextField
              :modelValue="
                (product.stock ?? 0) +
                ((product.pendingStock ?? 0) > 0 ? ' (+' + product.pendingStock + ')' : '')
              "
              inputId="quantity"
              :label="constants.quantity.label"
              readonly
            ></InputTextField>

            <InputAmountField
              v-model="product.price"
              inputId="price"
              :label="constants.price.label"
              :readonly
            />
          </div>

          <!-- Settima riga: note -->
          <div class="col-span-full">
            <TextAreaField
              v-model="product.notes"
              inputId="notes"
              :label="constants.notes.label"
              :readonly
            >
            </TextAreaField>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex justify-between items-center w-full mt-2">
          <!-- Bottoni di sinistra -->
          <div class="flex gap-2">
            <!-- Bottone Chiudi - Visualizzazione/Modifica senza cambiamenti-->
            <Button
              v-if="pristine"
              type="button"
              severity="secondary"
              :label="constants.close.label"
              :icon="constants.close.icon"
              @click="onFormClose"
            />
            <!-- Tasto Annulla - Inserimento/Modifica con cambiamenti -->
            <Button
              v-else
              type="button"
              severity="secondary"
              :label="constants.cancel.label"
              :icon="constants.cancel.icon"
              @click="onFormClose"
            />
            <!-- Tasto Reset - Inserimento/Modifica con cambiamenti  -->
            <Button
              type="button"
              v-if="dirty"
              :icon="constants.reset?.icon"
              severity="secondary"
              variant="text"
              rounded
              :aria-label="$t('common.labels.reset')"
              @click="onFormReset"
            />
          </div>
          <!-- Bottoni di destra -->
          <div class="flex gap-2">
            <!-- Tasto Edit - Visualizzazione  -->
            <Button
              v-if="readonly && canEdit"
              type="button"
              rounded
              text
              icon="pi pi-pen-to-square"
              severity="secondary"
              @click="onFormEdit"
            />
            <!-- Tasto Rettifica giacenza - Visualizzazione -->
            <Button
              v-if="readonly && canEdit && pristine"
              type="button"
              rounded
              text
              severity="secondary"
              :icon="adjustConstants.adjust.icon"
              :aria-label="adjustConstants.adjust.label"
              v-tooltip.top="adjustConstants.adjust.label"
              @click="openAdjustment"
            />
            <!-- Tasto Stampa - Visualizzazione -->
            <Button
              v-if="readonly && pristine"
              type="button"
              rounded
              text
              severity="secondary"
              :icon="printConstants.print.icon"
              :aria-label="printConstants.print.label"
              v-tooltip.top="printConstants.print.label"
              @click="printDialog = true"
            />
            <!-- Tasto Aggiorna - Modifica con cambiamenti   -->
            <Button
              v-if="dirty"
              type="button"
              :label="constants.update.label"
              :icon="constants.update.icon"
              @click="onFormSubmit"
            />
          </div>
        </div>
      </template>
    </Card>
    <ProductTimeline
      class="lg:col-start-2 lg:row-span-2"
      :productId="product.id"
      :refreshKey="historyKey"
      @editSale="openSale"
    />
  </div>

  <Button
    v-if="readonly && canEdit && (product.stock ?? 0) > 0"
    type="button"
    rounded
    size="large"
    icon="pi pi-shopping-cart"
    :aria-label="saleConstants.fieldset.legend"
    v-tooltip.left="saleConstants.fieldset.legend"
    class="!fixed bottom-6 right-6 z-40 !w-14 !h-14 shadow-lg"
    @click="saleDialog = true"
  />

  <Dialog
    :visible="!!groupEntry"
    @update:visible="groupEntry = undefined"
    modal
    :focusOnShow="false"
    :header="saleConstants.fieldset.pickLegend"
    class="w-[28rem] max-w-[95vw]"
  >
    <ul class="flex flex-col gap-2">
      <li
        v-for="sale in groupEntry?.sales"
        :key="sale.id"
        class="flex items-center gap-3 rounded-lg px-3 py-2 bg-surface-100 dark:bg-surface-800"
      >
        <div class="min-w-0 grow">
          <div class="text-sm font-medium">
            {{ sale.quantity }} × {{ formatCurrency(groupEntry?.price) }}
          </div>
          <div class="text-xs text-muted-color truncate">
            {{ sale.receiptNumber || '-' }}
          </div>
        </div>
        <Button
          icon="pi pi-pencil"
          rounded
          text
          severity="secondary"
          :aria-label="saleConstants.fieldset.editLegend"
          @click="openSaleEdit(groupEntry!, sale)"
        />
        <Button
          v-if="salePermissions(groupEntry?.date).remove"
          icon="pi pi-trash"
          rounded
          text
          severity="secondary"
          :aria-label="t('dialogs.delete.title')"
          @click="deleteGroupedSale(sale)"
        />
      </li>
    </ul>
  </Dialog>

  <Dialog
    :visible="saleDialog"
    @update:visible="(visible: boolean) => (visible ? (saleDialog = true) : onSaleClose())"
    modal
    :focusOnShow="false"
    :pt="{ pcCloseButton: { root: { class: '!outline-none' } } }"
    :header="
      saleForm.existingItem.value
        ? saleConstants.fieldset.editLegend
        : saleConstants.fieldset.legend
    "
    class="w-[40rem] max-w-[95vw]"
  >
    <SaleForm
      v-model="saleForm.item.value"
      @submit="onSaleSubmit"
      @reset="saleForm.handleReset"
      @close="onSaleClose"
      @cart="onAddToCart"
      @delete="onSaleDelete"
      editable
      :canDelete="canDeleteEdited"
      :loading="saleForm.loading.value"
      :validation="saleForm.validation.value"
      :changes="saleForm.changes.value"
      :dirty="saleForm.dirty.value"
      :pristine="saleForm.pristine.value"
      :existingItem="saleForm.existingItem.value"
      :max="(product.stock || 0) + editedQuantity"
    />
  </Dialog>

  <Dialog
    :visible="adjustDialog"
    @update:visible="(visible: boolean) => (visible ? (adjustDialog = true) : onAdjustClose())"
    modal
    :focusOnShow="false"
    :pt="{ pcCloseButton: { root: { class: '!outline-none' } } }"
    :header="adjustConstants.fieldset.legend"
    class="w-[40rem] max-w-[95vw]"
  >
    <StockAdjustmentForm
      v-model="adjustForm.item.value"
      @submit="onAdjustSubmit"
      @reset="adjustForm.handleReset"
      :loading="adjustForm.loading.value"
      :validation="adjustForm.validation.value"
      :changes="adjustForm.changes.value"
      :dirty="adjustForm.dirty.value"
      :stock="product.stock"
    />
  </Dialog>

  <Dialog
    v-model:visible="printDialog"
    modal
    :focusOnShow="false"
    :pt="{ pcCloseButton: { root: { class: '!outline-none' } } }"
    :header="printConstants.fieldset.legend"
    class="w-[36rem] max-w-[95vw]"
  >
    <PrintFieldset :model-value="product" @print="onPrint" />
  </Dialog>
  <ChangesDialog :changes="changes"></ChangesDialog>
</template>

<script setup lang="ts">
import { useRoles } from '@/composables/useRoles'
import AdminOnlyIcon from '@/components/layout/AdminOnlyIcon.vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { formatCurrency } from '@/utils/currencyUtils'
import { computed, onMounted, ref } from 'vue'
import Card from 'primevue/card'
import { Button, Dialog, ProgressBar } from 'primevue'
import ChangesDialog from '@/components/layout/ChangesDialog.vue'
import InputTextField from '@/components/layout/fields/InputTextField.vue'
import TextAreaField from '@/components/layout/fields/TextAreaField.vue'
import SelectField from '@/components/layout/fields/SelectField.vue'
import { useCategories } from '@/composables/useCategories'
import { useBrands } from '@/composables/useBrands'
import type { Product } from '@/types/product'

import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import SaleForm from './SaleForm.vue'
import StockAdjustmentForm from './StockAdjustmentForm.vue'
import { useProduct } from '@/composables/useProduct'
import PrintFieldset from './PrintFieldset.vue'
import ProductTimeline from './ProductTimeline.vue'
import { useProductSale } from '@/composables/useProductSale'
import { useProductStockAdjustment } from '@/composables/useProductStockAdjustment'
import { useProductPrintConstants } from '@/utils/i18nConstants'

const { canEdit } = useRoles()
const { t } = useI18n()
const router = useRouter()

const openReceipt = () =>
  router.push({
    name: 'usedReceipt',
    params: { id: product.value.usedReceiptId },
    query: { editable: 'false' },
  })

const emit = defineEmits<{
  submit: [product: Product]
  close: []
  edit: []
}>()

const condition = computed(() =>
  product.value.condition ? ' - ' + constants.card.condition[product.value.condition] : '',
)

interface ProductFormProps {
  id: string | number | null | undefined
  editable: boolean
}

const props = withDefaults(defineProps<ProductFormProps>(), {
  editable: false,
})

const { categories, loading: categoriesLoading, getCategoryDepth } = useCategories()
const { brands, loading: brandsLoading, formatter: brandFormatter } = useBrands()

const {
  product,
  loading: formLoading,
  changes,
  dirty,
  pristine,
  loadProduct,
  handleSubmit,
  handleReset,
  handleClose,
  handlePrint,
  constants,
  setProduct,
} = useProduct()

const readonly = computed(() => !props.editable)

onMounted(async () => {
  formLoading.value = true
  await loadProduct(props.id as number)

  // Imposto il prezzo di vendita iniziale della vendita al prezzo del prodotto caricato
  saleForm.setItem({
    ...saleForm.item.value,
    salePrice: product.value.price,
  })

  formLoading.value = false
})

const onFormSubmit = async () => {
  const result = await handleSubmit()
  if (result) historyKey.value++
  if (result && result !== true) emit('submit', result)
}

const onFormReset = async () => {
  await handleReset()
}

const onFormEdit = () => {
  emit('edit')
}

const onFormClose = async () => {
  if (await handleClose()) emit('close')
}

const onPrint = (quantity: number) => {
  printDialog.value = false
  handlePrint(quantity)
}

/* SALE E RETTIFICA */

const printConstants = useProductPrintConstants()
const printDialog = ref(false)

const historyKey = ref(0)

const {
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
} = useProductSale({
  product,
  productId: () => props.id as number,
  historyKey,
  setProduct,
  loadProduct,
})

const { adjustConstants, adjustDialog, adjustForm, openAdjustment, onAdjustClose, onAdjustSubmit } =
  useProductStockAdjustment({ product, historyKey, setProduct })
</script>
