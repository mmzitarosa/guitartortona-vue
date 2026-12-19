<template>
  <Card>
    <template #content>
      <DataTable
        :pt="spacedRowsPt"
        :rowClass="() => spacedRowClass"
        tableStyle="table-layout: fixed"
        class="table-dense"
        :value="products"
        lazy
        paginator
        :totalRecords
        @page="onPage"
        :rows="props.filter.size"
        :first="props.filter.first"
        dataKey="id"
        :loading
        rowHover
        selectionMode="single"
        @rowSelect="onRowSelect"
      >
        <template #header>
          <ListFilterBar
            v-model="_condition"
            :hasFilters
            :options="conditionConstants.options"
            @clear="emit('clear')"
          />
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <!-- Prodotto: categoria piccola sopra, sotto marca e descrizione. L'imbuto indica una ricerca
             (barra in alto) o un filtro di categoria, marca o descrizione attivo -->
        <Column class="w-[38%] md:w-[52%]" bodyClass="truncate">
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.product"
              :active="hasSearch"
              @clear="emit('clearSearch')"
            />
          </template>
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <AdminOnlyIcon v-if="data.adminOnly" />
              <div class="min-w-0 grow">
                <p class="truncate text-xs text-muted-color">
                  {{ getCategory(data.categoryId)?.name }}
                </p>
                <p class="truncate" v-tooltip.top="productLabel(data)" v-tooltip-if-truncated>
                  {{ productLabel(data) }}
                </p>
              </div>
            </div>
          </template>
        </Column>
        <Column class="w-[20%] md:w-[16%]" bodyStyle="text-align:center">
          <!-- L'imbuto pieno indica che si vedono solo i prodotti disponibili; un clic alterna disponibili e tutti -->
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.quantity"
              :active="_available"
              centered
              activatable
              v-tooltip.top="constants.filters.available"
              @activate="_available = true"
              @clear="_available = false"
            />
          </template>
          <template #body="{ data }">
            <p v-if="data">
              {{ data.stock ?? 0
              }}<span class="text-orange-500 whitespace-nowrap" v-if="data.stockPending">{{
                ' (+' + data.stockPending + ')'
              }}</span>
            </p>
          </template>
        </Column>
        <Column
          class="w-[30%] md:w-[22%]"
          bodyClass="truncate"
          :header="constants.columns.price"
          bodyStyle="text-align:right"
          :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        >
          <template #body="{ data }">
            <p v-if="data.price">{{ formatCurrency(data.price) }}</p>
          </template>
        </Column>
        <Column class="w-[12%] md:w-[10%]" bodyStyle="text-align:center">
          <template #header>
            <FilterColumnHeader
              :label="conditionConstants.column"
              :active="!!_condition"
              labelClass="hidden md:inline"
              centered
              @clear="_condition = undefined"
            />
          </template>
          <template #body="{ data }">
            <IconTag
              v-if="data.condition && conditionOf(data.condition)"
              v-bind="iconTagProps(data.condition)"
            />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { spacedRowClass, spacedRowsPt } from '@/utils/tableRows'
import IconTag from '@/components/layout/IconTag.vue'
import AdminOnlyIcon from '@/components/layout/AdminOnlyIcon.vue'
import FilterColumnHeader from '@/components/layout/FilterColumnHeader.vue'
import ListFilterBar from '@/components/layout/ListFilterBar.vue'
import {
  Card,
  Column,
  DataTable,
  type DataTablePageEvent,
  type DataTableRowSelectEvent,
} from 'primevue'
import { computed, watch } from 'vue'
import { useCategories } from '@/composables/useCategories'
import { useBrands } from '@/composables/useBrands'
import { useProductsTable } from '@/composables/useProductsTable'
import { formatCurrency } from '@/utils/currencyUtils'
import { useConditionConstants, useProductsTableConstants } from '@/utils/i18nConstants'

const conditionConstants = useConditionConstants()
const constants = useProductsTableConstants()
const conditionOf = (value: 'NEW' | 'USED') =>
  conditionConstants.options.find((option) => option.value === value)

// IconTag riceve solo etichetta, icona e severità: `value` farebbe comparire anche il testo nel Tag
const iconTagProps = (value: 'NEW' | 'USED') => {
  const { label, icon, severity } = conditionOf(value)!
  return { label, icon, severity }
}

const { products, totalRecords, loadProducts, loading } = useProductsTable()

const { getBrand } = useBrands()
const { getCategory } = useCategories()

const props = defineProps<{
  filter: {
    page: number
    size: number
    first: number
    available: boolean
    categoryId?: number
    brandId?: number
    description?: string
    search?: string
    condition?: 'NEW' | 'USED'
  }
}>()

const emit = defineEmits<{
  page: [page: number, size: number]
  rowSelect: [id?: number, edit?: boolean]
  filter: [
    categoryId?: number,
    brandId?: number,
    description?: string,
    available?: boolean,
    condition?: 'NEW' | 'USED',
  ]
  clear: []
  clearSearch: []
}>()

// Ricarica la tabella quando cambiano pagina o filtri (query della route)
watch(
  () => props.filter,
  (filter) =>
    loadProducts({
      search: filter.search,
      description: filter.description,
      categoryId: filter.categoryId,
      brandId: filter.brandId,
      condition: filter.condition,
      available: filter.available,
      page: filter.page,
      size: filter.size,
    }),
  { immediate: true },
)

const onRowSelect = (data: DataTableRowSelectEvent): void => {
  emit('rowSelect', data.data.id, false)
}

const productLabel = (data: { brandId?: number; description?: string }) =>
  [getBrand(data.brandId)?.name, data.description].filter(Boolean).join(' · ')

const hasSearch = computed(
  () =>
    !!(
      props.filter.search ||
      props.filter.description ||
      props.filter.categoryId ||
      props.filter.brandId
    ),
)
const hasFilters = computed(
  () => hasSearch.value || !!props.filter.condition || props.filter.available,
)

const _condition = computed({
  get: (): 'NEW' | 'USED' | undefined => props.filter.condition,
  set: (value?: 'NEW' | 'USED'): void =>
    onFilter(
      props.filter.categoryId,
      props.filter.brandId,
      props.filter.description,
      props.filter.available,
      value || undefined,
    ),
})

const _available = computed({
  get: (): boolean => props.filter.available,
  set: (value: boolean): void =>
    onFilter(
      props.filter.categoryId,
      props.filter.brandId,
      props.filter.description,
      value,
      props.filter.condition,
    ),
})

const onPage = (event: DataTablePageEvent): void => {
  const rows = event.rows
  const page = event.first / rows
  emit('page', page, rows)
}

const onFilter = (
  categoryId?: number,
  brandId?: number,
  description?: string,
  available?: boolean,
  condition?: 'NEW' | 'USED',
): void => {
  emit('filter', categoryId, brandId, description, available, condition)
}
</script>
