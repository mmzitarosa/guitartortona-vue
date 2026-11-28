<template>
  <Card>
    <template #content>
      <DataTable
        tableStyle="table-layout: fixed"
        class="table-dense max-md:[&_thead_tr:nth-child(2)]:hidden"
        :pt="{ header: { class: 'md:hidden' } }"
        v-model:filters="filters"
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
        filterDisplay="row"
        selectionMode="single"
        @rowSelect="onRowSelect"
      >
        <!-- Sotto md la riga dei filtri nelle intestazioni è nascosta: i filtri stanno qui -->
        <template #header>
          <div class="grid grid-cols-2 gap-2">
            <InputText
              v-model="descriptionText"
              :placeholder="constants.filters.description"
              class="col-span-2"
              :class="descriptionText ? 'border-black! text-black!' : ''"
            />
            <Select
              v-model="_categoryId"
              :options="categories"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="categoriesLoading"
              :placeholder="constants.filters.category"
              :class="_categoryId ? 'border-black! text-black!' : ''"
            />
            <Select
              v-model="_brandId"
              :options="brands"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="brandsLoading"
              :placeholder="constants.filters.brand"
              :class="_brandId ? 'border-black! text-black!' : ''"
            />
            <Select
              v-model="_condition"
              :options="conditionConstants.options"
              optionValue="value"
              optionLabel="label"
              showClear
              :placeholder="conditionConstants.filter"
              :class="_condition ? 'border-black! text-black!' : ''"
            >
              <template #option="{ option }">
                <Tag :value="option.label" :severity="option.severity" />
              </template>
              <template #value="{ value, placeholder }">
                <Tag
                  v-if="value"
                  :value="conditionOf(value)?.label"
                  :severity="conditionOf(value)?.severity"
                />
                <span v-else>{{ placeholder }}</span>
              </template>
            </Select>
            <Button
              @click="_available = !_available"
              :severity="_available ? 'contrast' : 'secondary'"
              >Stock</Button
            >
          </div>
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <Column
          class="w-[15%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.category"
          filterField="categoryId"
          :showFilterMenu="false"
        >
          <template #filter>
            <Select
              v-model="_categoryId"
              :options="categories"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="categoriesLoading"
              :placeholder="constants.filters.category"
              class="w-full"
              :class="_categoryId ? 'border-black! text-black!' : ''"
            />
          </template>

          <template #body="{ data }">
            <p v-if="data.categoryId">{{ getCategory(data.categoryId)?.name }}</p>
          </template>
        </Column>
        <Column
          class="w-[14%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.brand"
          filterField="brandId"
          :showFilterMenu="false"
        >
          <template #filter>
            <Select
              v-model="_brandId"
              :options="brands"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="brandsLoading"
              :placeholder="constants.filters.brand"
              class="w-full"
              :class="_brandId ? 'border-black! text-black!' : ''"
            />
          </template>
          <template #body="{ data }">
            <p v-if="data.brandId">{{ getBrand(data.brandId)?.name }}</p>
          </template>
        </Column>
        <Column
          class="w-[47%] md:w-[26%]"
          bodyClass="truncate"
          filterField="description"
          :header="constants.columns.description"
          :showFilterMenu="false"
        >
          <template #filter>
            <InputText
              v-model="descriptionText"
              :placeholder="constants.filters.description"
              class="w-full"
              :class="descriptionText ? 'border-black! text-black!' : ''"
            />
          </template>
          <template #body="{ data }">
            <p
              v-if="data.description"
              class="truncate"
              v-tooltip.top="data.description"
              v-tooltip-if-truncated
            >
              {{ data.description }}
            </p>
            <!-- Sotto md categoria, marca e condizione non hanno colonna propria -->
            <div class="flex items-center gap-2 pt-1 md:hidden">
              <IconTag
                v-if="data.condition && conditionOf(data.condition)"
                class="shrink-0"
                v-bind="iconTagProps(data.condition)"
              />
              <span class="truncate text-xs text-muted-color">
                {{
                  [getCategory(data.categoryId)?.name, getBrand(data.brandId)?.name]
                    .filter(Boolean)
                    .join(' · ')
                }}
              </span>
            </div>
          </template>
        </Column>
        <Column
          class="w-[15%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          filterField="condition"
          :showFilterMenu="false"
          style="text-align: center"
        >
          <template #header>
            <span class="p-datatable-column-title w-full">{{ conditionConstants.column }}</span>
          </template>
          <template #filter>
            <Select
              v-model="_condition"
              :options="conditionConstants.options"
              optionValue="value"
              optionLabel="label"
              showClear
              :placeholder="conditionConstants.filter"
              class="w-full"
              :class="_condition ? 'border-black! text-black!' : ''"
            >
              <template #option="{ option }">
                <Tag :value="option.label" :severity="option.severity" />
              </template>
              <template #value="{ value, placeholder }">
                <Tag
                  v-if="value"
                  :value="conditionOf(value)?.label"
                  :severity="conditionOf(value)?.severity"
                />
                <span v-else>{{ placeholder }}</span>
              </template>
            </Select>
          </template>
          <template #body="{ data }">
            <IconTag
              v-if="data.condition && conditionOf(data.condition)"
              v-bind="iconTagProps(data.condition)"
            />
          </template>
        </Column>
        <Column
          class="w-[25%] md:w-[14%]"
          filterField="available"
          :showFilterMenu="false"
          style="text-align: center"
        >
          <template #header>
            <span class="p-datatable-column-title w-full">{{ constants.columns.quantity }}</span>
          </template>
          <template #filter>
            <Button
              @click="_available = !_available"
              :severity="_available ? 'contrast' : 'secondary'"
              class="w-18"
              >Stock</Button
            >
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
        <Column class="w-[28%] md:w-[16%]" style="text-align: right" bodyClass="truncate">
          <template #header>
            <span class="p-datatable-column-title w-full">{{ constants.columns.price }}</span>
          </template>

          <template #body="{ data }">
            <p v-if="data.price">{{ formatCurrency(data.price) }}</p>
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import IconTag from '@/components/layout/IconTag.vue'
import {
  Button,
  Card,
  Column,
  DataTable,
  type DataTableFilterMeta,
  type DataTablePageEvent,
  type DataTableRowSelectEvent,
  InputText,
  Select,
  Tag,
} from 'primevue'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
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

const { brands, loading: brandsLoading, getBrand } = useBrands()
const { categories, loading: categoriesLoading, getCategory } = useCategories()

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

const filters = computed((): DataTableFilterMeta => {
  return {
    categoryId: { value: props.filter.categoryId, matchMode: FilterMatchMode.EQUALS },
    brandId: { value: props.filter.brandId, matchMode: FilterMatchMode.EQUALS },
    condition: { value: props.filter.condition, matchMode: FilterMatchMode.EQUALS },
    available: {
      value: props.filter.available ? true : undefined,
      matchMode: FilterMatchMode.EQUALS,
    },
  }
})

const currentDescription = () => descriptionText.value.trim() || undefined

const _categoryId = computed({
  get: (): number | undefined => props.filter.categoryId,
  set: (value?: number): void =>
    onFilter(value, _brandId.value, currentDescription(), _available.value, _condition.value),
})

const _brandId = computed({
  get: (): number | undefined => props.filter.brandId,
  set: (value?: number): void =>
    onFilter(_categoryId.value, value, currentDescription(), _available.value, _condition.value),
})

const _condition = computed({
  get: (): 'NEW' | 'USED' | undefined => props.filter.condition,
  set: (value?: 'NEW' | 'USED'): void =>
    onFilter(_categoryId.value, _brandId.value, currentDescription(), _available.value, value),
})

// Il testo digitato è locale; il filtro parte 300 ms dopo l'ultimo carattere
const FILTER_DELAY_MS = 300
const descriptionText = ref(props.filter.description ?? '')
let descriptionTimer: ReturnType<typeof setTimeout> | undefined

watch(descriptionText, (value) => {
  clearTimeout(descriptionTimer)
  descriptionTimer = setTimeout(() => {
    const description = value.trim() || undefined
    if (description !== props.filter.description)
      onFilter(_categoryId.value, _brandId.value, description, _available.value, _condition.value)
  }, FILTER_DELAY_MS)
})

// Il filtro può cambiare dall'esterno (es. link o navigazione): riallineo il campo
watch(
  () => props.filter.description,
  (value) => {
    if ((value ?? '') !== descriptionText.value.trim()) descriptionText.value = value ?? ''
  },
)

onBeforeUnmount(() => clearTimeout(descriptionTimer))

const _available = computed({
  get: (): boolean => props.filter.available,
  set: (value?: boolean): void =>
    onFilter(_categoryId.value, _brandId.value, currentDescription(), value, _condition.value),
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
