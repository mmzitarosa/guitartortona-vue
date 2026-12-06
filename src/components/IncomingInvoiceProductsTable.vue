<template>
  <div v-if="hasProducts" class="mt-6">
    <DataTable
      :pt="spacedRowsPt"
      :rowClass="() => spacedRowClass"
      :value="products"
      dataKey="id"
      rowHover
      selectionMode="single"
      tableStyle="table-layout: fixed"
      class="table-dense"
      @rowSelect="onView($event.data)"
    >
      <template #empty>{{ constants.table.empty }}</template>
      <template #loading>{{ constants.table.loading }}</template>
      <!-- Categoria, marca e descrizione sono i dati principali e stanno in un'unica colonna; sotto
           l'acquisto unitario compare l'importo (acquisto per quantità), dato secondario. IVA e
           vendita sono secondarie: sotto md non hanno colonna e stanno in una riga piccola sotto il prodotto -->
      <Column
        class="w-[52%] md:w-[30%]"
        bodyClass="truncate"
        :header="constants.table.columns.product"
      >
        <template #body="{ data }">
          <p class="truncate text-xs text-muted-color">
            {{ getCategory(data.product?.categoryId)?.name }}
          </p>
          <p class="truncate" v-tooltip.top="productLabel(data.product)" v-tooltip-if-truncated>
            {{ productLabel(data.product) }}
          </p>
          <p class="truncate text-xs text-muted-color md:hidden">
            {{ secondaryInfo(data) }}
          </p>
        </template>
      </Column>

      <Column
        field="quantity"
        class="w-[14%] md:w-[11%]"
        bodyStyle="text-align:center"
        :pt="{ columnHeaderContent: { class: 'justify-center' } }"
        :header="constants.table.columns.quantityShort"
      ></Column>

      <Column
        class="w-[34%] md:w-[25%]"
        bodyClass="truncate"
        bodyStyle="text-align:right"
        :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        :header="constants.table.columns.purchase"
      >
        <template #body="{ data }">
          <p v-if="data.purchasePrice">{{ formatCurrency(data.purchasePrice) }}</p>
          <p
            v-if="data.quantity && data.purchasePrice"
            class="truncate text-xs text-muted-color"
            v-tooltip.top="constants.table.columns.amount"
          >
            {{ formatProductAmount(data) }}
          </p>
        </template>
      </Column>

      <Column
        class="w-[12%]"
        headerClass="hidden md:table-cell"
        bodyClass="hidden md:table-cell"
        bodyStyle="text-align:center"
        :pt="{ columnHeaderContent: { class: 'justify-center' } }"
        :header="constants.table.columns.vat"
      >
        <template #body="{ data }">
          <p v-if="data.vat">{{ data.vat + '%' }}</p>
        </template>
      </Column>

      <Column
        class="w-[22%]"
        headerClass="hidden md:table-cell"
        bodyClass="hidden truncate md:table-cell"
        bodyStyle="text-align:right"
        :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        :header="constants.table.columns.sale"
      >
        <template #body="{ data }">
          <p v-if="data.product?.price">{{ formatCurrency(data.product.price) }}</p>
        </template>
      </Column>
    </DataTable>

    <!-- I totali stanno fuori dalla tabella ma sotto le sue colonne: stesse larghezze e stesso padding.
         L'IVA inclusa non ha colonna e va su una riga a parte -->
    <dl class="mt-2 text-sm">
      <div class="flex px-2 py-1">
        <dt class="w-[52%] md:w-[30%]">
          {{ constants.table.footer.total }} {{ constants.table.footer.vatExcluded }}
        </dt>
        <dd class="w-[14%] text-center tabular-nums md:w-[11%]">{{ totalQuantityFormatted }}</dd>
        <dd class="w-[34%] text-right tabular-nums md:w-[25%]">
          {{ totalPurchasePriceFormatted }}
        </dd>
      </div>
      <div class="flex px-2 py-1">
        <dt class="w-[66%] md:w-[41%]">
          {{ constants.table.footer.total }} {{ constants.table.footer.vatIncluded }}
        </dt>
        <dd class="w-[34%] text-right tabular-nums md:w-[25%]">{{ totalAmountFormatted }}</dd>
      </div>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { spacedRowClass, spacedRowsPt } from '@/utils/tableRows'
import { computed } from 'vue'
import { Column, DataTable } from 'primevue'
import type { IncomingInvoice } from '@/types/incomingInvoice'
import type { IncomingInvoiceProductLight } from '@/types/incomingInvoiceProduct'
import { useIncomingInvoiceProductsTable } from '@/composables/useIncomingInvoiceProductsTable'
import { useIncomingInvoiceProductsTableConstants } from '@/utils/i18nConstants'
import { useBrands } from '@/composables/useBrands'
import { useCategories } from '@/composables/useCategories'

interface IncomingInvoiceProductsTableProps {
  invoice: IncomingInvoice
  editable?: boolean
}

const props = withDefaults(defineProps<IncomingInvoiceProductsTableProps>(), {
  editable: false,
})

const emit = defineEmits<{
  edit: [product: IncomingInvoiceProductLight]
  view: [product: IncomingInvoiceProductLight]
}>()
const constants = useIncomingInvoiceProductsTableConstants()

const { getBrand } = useBrands()

const { getCategory } = useCategories()

const {
  products,
  hasProducts,
  totalQuantityFormatted,
  totalPurchasePriceFormatted,
  totalAmountFormatted,
  formatCurrency,
  formatProductAmount,
} = useIncomingInvoiceProductsTable(computed(() => props.invoice))

const productLabel = (product: IncomingInvoiceProductLight['product']): string =>
  [getBrand(product?.brandId)?.name, product?.description].filter(Boolean).join(' · ')

const secondaryInfo = (data: IncomingInvoiceProductLight): string =>
  [
    data.vat && `${constants.table.columns.vat} ${data.vat}%`,
    data.product?.price && `${constants.table.columns.sale} ${formatCurrency(data.product.price)}`,
  ]
    .filter(Boolean)
    .join(' · ')

const onView = (product: IncomingInvoiceProductLight) => {
  emit('view', product)
}
</script>
