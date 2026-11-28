<template>
  <Card>
    <template #content>
      <DataTable
        tableStyle="table-layout: fixed"
        class="table-dense"
        v-model:filters="filters"
        :value="rows"
        :paginator="rows.length > props.filter.size"
        @page="onPage"
        :rows="props.filter.size"
        :first="props.filter.first"
        dataKey="id"
        :pt="{ rowExpansion: { class: 'hover:!bg-transparent' } }"
        :expandedRows
        :loading
        rowHover
        :globalFilterFields="['customer', 'status']"
        selectionMode="single"
        @rowSelect="onRowSelect"
      >
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <SelectField
              v-model="_customer"
              inputId="customer"
              :options="customerNames"
              optionValue="name"
              optionLabel="name"
              showClear
              :label="constants.customerFilter"
              class="w-64"
            />

            <ListFilterActions
              v-model="_view"
              :hasFilters="!!(_status || _customer || _archived)"
              :options="viewOptions"
              @clear="onFilter(undefined, undefined, false)"
            />
          </div>
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <Column
          class="w-[14%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.date"
          ><template #body="{ data }">{{ formatDate(data.date) }}</template></Column
        >
        <Column
          field="number"
          class="w-[18%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.number"
        ></Column>
        <Column class="w-[84%] md:w-[40%]" bodyClass="truncate">
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.customer"
              :active="!!_customer"
              @clear="_customer = undefined"
            />
          </template>

          <template #body="{ data }">
            <p
              v-if="data.customer"
              class="truncate"
              v-tooltip.top="data.customer"
              v-tooltip-if-truncated
            >
              {{ data.customer }}
            </p>
            <!-- Sotto md data e importo non hanno colonna propria: vivono sotto il cliente -->
            <p class="truncate text-xs text-muted-color md:hidden">
              {{ formatDate(data.date) }}
              <template v-if="data.amount"> · {{ formatCurrency(data.amount) }}</template>
            </p>
          </template>
        </Column>
        <Column
          class="w-[16%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          bodyStyle="text-align:right"
          :pt="{ columnHeaderContent: { class: 'justify-end' } }"
          :header="constants.columns.amount"
        >
          <template #body="{ data }">
            <p v-if="data.amount">{{ formatCurrency(data.amount) }}</p>
          </template>
        </Column>
        <Column
          field="status"
          class="w-[16%] md:w-[12%]"
          bodyStyle="text-align:center"
          :showFilterMatchModes="false"
          :showClearButton="false"
          :showApplyButton="false"
        >
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.status"
              :active="!!_view"
              labelClass="hidden md:inline"
              centered
              @clear="_view = undefined"
            />
          </template>
          <template #body="{ data }">
            <IconTag
              v-if="data && constants.status[statusOf(data)]"
              v-bind="constants.status[statusOf(data)]"
            />
          </template>
        </Column>
        <!-- I prodotti della ricevuta sono sempre visibili: nessun comando per comprimere -->
        <template #expansion="{ data }">
          <div v-if="data.items?.length" class="pb-2 text-sm min-w-0">
            <div
              v-for="item in data.items"
              :key="item.id"
              class="cursor-pointer rounded -mx-2 px-2 py-1 hover:bg-surface-100 dark:hover:bg-surface-800"
              @click.stop="emit('productSelect', item.productId)"
            >
              <div class="flex items-baseline gap-4">
                <span class="w-16 shrink-0 font-medium">{{ item.reference }}</span>
                <span
                  class="min-w-0 grow truncate"
                  v-tooltip.top="itemDescription(item)"
                  v-tooltip-if-truncated
                  >{{ itemDescription(item) }}</span
                >
                <span class="flex w-36 shrink-0 justify-between tabular-nums">
                  <span class="text-xs text-muted-color">{{ constants.item.cost }}</span>
                  {{ formatCurrency(item.cost) }}
                </span>
              </div>
              <!-- Dati di vendita (solo a prodotto venduto): data, scontrino, margine e IVA nelle stesse
                   colonne anche se qualcuno manca; il prezzo ha lo stesso blocco del costo, così le etichette si allineano -->
              <div v-if="item.saleDate" class="flex items-baseline gap-4 text-xs text-muted-color">
                <span class="w-16 shrink-0"></span>
                <div
                  class="grid min-w-0 grow grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,0.5fr)] gap-x-4"
                >
                  <span class="truncate">{{ constants.item.saleDate }} {{ item.saleDate }}</span>
                  <span class="truncate">
                    <template v-if="item.saleReceipt"
                      >{{ constants.item.receipt }} {{ item.saleReceipt }}</template
                    >
                  </span>
                  <span
                    class="truncate tabular-nums"
                    :class="(item.margin ?? 0) < 0 ? 'text-red-500' : 'text-green-600'"
                    >{{ constants.item.margin }} {{ formatCurrency(item.margin) }}</span
                  >
                  <span class="truncate">
                    <template v-if="item.saleVat != null"
                      >{{ constants.item.vat }} {{ item.saleVat }}%</template
                    >
                  </span>
                </div>
                <span class="flex w-36 shrink-0 justify-between tabular-nums">
                  <span>{{ constants.item.price }}</span>
                  <span>{{ formatCurrency(item.salePrice) }}</span>
                </span>
              </div>
            </div>
          </div>
        </template>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import {
  Card,
  Column,
  DataTable,
  type DataTableFilterMeta,
  type DataTablePageEvent,
  type DataTableRowSelectEvent,
} from 'primevue'
import IconTag from '@/components/layout/IconTag.vue'
import FilterColumnHeader from '@/components/layout/FilterColumnHeader.vue'
import { computed, onMounted } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import { useUsedReceiptsTable } from '@/composables/useUsedReceiptsTable'
import { useUsedReceiptsTableConstants } from '@/utils/i18nConstants'
import { useRoles } from '@/composables/useRoles'
import { formatDate } from '@/utils/dateUtils'
import { formatCurrency } from '@/utils/currencyUtils'
import type { UsedReceiptLightItem } from '@/types/usedReceipt'
import SelectField from '@/components/layout/fields/SelectField.vue'
import ListFilterActions from '@/components/layout/ListFilterActions.vue'

const constants = useUsedReceiptsTableConstants()

const { usedReceipts, archivedReceipts, totalArchived, totalDrafts, loadUsedReceipts, loading } =
  useUsedReceiptsTable()
const { isAdmin } = useRoles()

const props = defineProps<{
  filter: {
    page: number
    size: number
    first: number
    customer?: string
    status?: string
    archived?: boolean
  }
}>()

const emit = defineEmits<{
  page: [page: number, size: number]
  rowSelect: [id?: number, edit?: boolean]
  productSelect: [id: number]
  filter: [customer?: string, status?: string, archived?: boolean]
}>()

onMounted(loadUsedReceipts)

const onRowSelect = (data: DataTableRowSelectEvent): void => {
  emit('rowSelect', data.data.id, false)
}

const filters = computed(
  (): DataTableFilterMeta => ({
    customer: { value: props.filter.customer, matchMode: FilterMatchMode.EQUALS },
    status: { value: props.filter.status, matchMode: FilterMatchMode.EQUALS },
  }),
)

const _archived = computed({
  get: (): boolean => !!props.filter.archived && isAdmin,
  set: (value: boolean): void => onFilter(_customer.value, _status.value, value),
})

const rows = computed(() => (_archived.value ? archivedReceipts.value : usedReceipts.value))

// Nell'elenco delle eliminate lo stato mostrato è sempre "eliminata"
const statusOf = (data: { status: string }) =>
  (_archived.value ? 'ARCHIVED' : data.status) as keyof typeof constants.status

const expandedRows = computed(() =>
  Object.fromEntries(rows.value.map((receipt) => [receipt.id, true])),
)

const itemDescription = (item: UsedReceiptLightItem) =>
  [item.category, item.brand, item.description].filter(Boolean).join(' · ')

// Il filtro cliente offre i nomi presenti nell'elenco visualizzato
const customerNames = computed(() =>
  [
    ...new Set(
      rows.value.map((receipt) => receipt.customer).filter((name): name is string => !!name),
    ),
  ]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name })),
)

const _customer = computed({
  get: (): string | undefined => props.filter.customer,
  set: (value?: string): void => onFilter(value, _status.value, _archived.value),
})

const _status = computed({
  get: (): string | undefined => props.filter.status,
  set: (value?: string): void => onFilter(_customer.value, value, _archived.value),
})

// Un solo filtro per la vista: bozze/da confermare ed eliminate si escludono a vicenda
const _view = computed({
  get: (): string | undefined => (_archived.value ? 'ARCHIVED' : _status.value || undefined),
  set: (v?: string): void =>
    onFilter(_customer.value, v && v !== 'ARCHIVED' ? v : undefined, v === 'ARCHIVED'),
})

const viewOptions = computed(() =>
  [
    {
      value: 'DRAFT',
      severity: constants.status.DRAFT.severity,
      label: constants.status.DRAFT.label + ' (' + totalDrafts.value + ')',
      show: totalDrafts.value > 0,
    },
    {
      value: 'ARCHIVED',
      severity: constants.status.ARCHIVED.severity,
      label: constants.status.ARCHIVED.label + ' (' + totalArchived.value + ')',
      show: isAdmin && totalArchived.value > 0,
    },
  ].filter((option) => option.show || option.value === _view.value),
)

const onPage = (event: DataTablePageEvent): void => {
  const size = event.rows
  emit('page', event.first / size, size)
}

const onFilter = (customer?: string, status?: string, archived?: boolean): void => {
  emit('filter', customer, status, archived)
}
</script>
