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
      <template #empty>{{ constants.empty }}</template>
      <!-- Le colonne sono le stesse a ogni larghezza. Categoria, marca e descrizione sono i dati
           principali e stanno in un'unica colonna; il numero (Numero/Anno Lettera) è assegnato
           alla registrazione -->
      <Column
        v-if="registered"
        class="w-[22%] md:w-[12%]"
        bodyClass="truncate"
        :header="constants.columns.number"
      >
        <template #body="{ data }">
          <p>{{ data.reference }}</p>
        </template>
      </Column>

      <Column
        :class="registered ? 'w-[48%] md:w-[44%]' : 'w-[70%] md:w-[56%]'"
        bodyClass="truncate"
        :header="constants.columns.product"
      >
        <template #body="{ data }">
          <p class="truncate text-xs text-muted-color">
            {{ getCategory(data.product?.categoryId)?.name }}
          </p>
          <p class="truncate" v-tooltip.top="productLabel(data)" v-tooltip-if-truncated>
            {{ productLabel(data) }}
          </p>
          <!-- IVA e vendita sono secondarie: sotto md non hanno colonna -->
          <p class="truncate text-xs text-muted-color md:hidden">{{ secondaryInfo(data) }}</p>
        </template>
      </Column>

      <Column
        class="w-[30%] md:w-[18%]"
        bodyClass="truncate"
        bodyStyle="text-align:right"
        :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        :header="constants.columns.amount"
      >
        <template #body="{ data }">
          <p v-if="data.purchasePrice">{{ formatCurrency(data.purchasePrice) }}</p>
        </template>
      </Column>

      <Column
        class="w-[10%]"
        headerClass="hidden md:table-cell"
        bodyClass="hidden md:table-cell"
        bodyStyle="text-align:center"
        :pt="{ columnHeaderContent: { class: 'justify-center' } }"
        :header="constants.columns.vat"
      >
        <template #body="{ data }">
          <p>{{ (data.vat ?? 0) + '%' }}</p>
        </template>
      </Column>

      <Column
        class="w-[16%]"
        headerClass="hidden md:table-cell"
        bodyClass="hidden truncate md:table-cell"
        bodyStyle="text-align:right"
        :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        :header="constants.columns.sale"
      >
        <template #body="{ data }">
          <p v-if="data.product?.price">{{ formatCurrency(data.product.price) }}</p>
        </template>
      </Column>
    </DataTable>

    <!-- Il totale sta fuori dalla tabella ma sotto la colonna dell'importo: stesse larghezze e padding -->
    <dl class="mt-2 flex px-2 py-1 text-sm">
      <dt class="w-[70%] md:w-[56%]">{{ constants.total }}</dt>
      <dd class="w-[30%] text-right tabular-nums md:w-[18%]">{{ formatCurrency(total) }}</dd>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { spacedRowClass, spacedRowsPt } from '@/utils/tableRows'
import { computed } from 'vue'
import { Column, DataTable } from 'primevue'
import type { UsedReceipt } from '@/types/usedReceipt'
import { receiptAmount } from '@/types/usedReceipt'
import type { UsedReceiptProductLight } from '@/types/usedReceiptProduct'
import { useUsedReceiptConstants } from '@/utils/i18nConstants'
import { useBrands } from '@/composables/useBrands'
import { useCategories } from '@/composables/useCategories'
import { formatCurrency } from '@/utils/currencyUtils'

interface UsedReceiptProductsTableProps {
  receipt: UsedReceipt
}

const props = defineProps<UsedReceiptProductsTableProps>()

const emit = defineEmits<{
  view: [product: UsedReceiptProductLight]
}>()

const { table: constants } = useUsedReceiptConstants()
const { getBrand } = useBrands()
const { getCategory } = useCategories()

const products = computed(() => props.receipt.items ?? [])
const hasProducts = computed(() => products.value.length > 0)
const total = computed(() => receiptAmount(props.receipt))

// Dopo la registrazione i prodotti hanno il riferimento Numero/Anno Lettera
const registered = computed(() => props.receipt.status === 'COMPLETED')

const productLabel = (item: UsedReceiptProductLight): string =>
  [getBrand(item.product?.brandId)?.name, item.product?.description].filter(Boolean).join(' · ')

const secondaryInfo = (item: UsedReceiptProductLight): string =>
  [
    `${constants.columns.vat} ${item.vat ?? 0}%`,
    item.product?.price && `${constants.columns.sale} ${formatCurrency(item.product.price)}`,
  ]
    .filter(Boolean)
    .join(' · ')

const onView = (product: UsedReceiptProductLight) => emit('view', product)
</script>
