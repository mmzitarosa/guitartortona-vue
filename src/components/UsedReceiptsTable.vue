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
        :pt="receiptGroupPt"
        :rowClass="receiptRowClass"
        :expandedRows
        :loading
        rowHover
        selectionMode="single"
        @rowSelect="onRowSelect"
      >
        <template #header>
          <ListFilterBar
            v-model="_view"
            :hasFilters="!!(_status || _customer || _archived)"
            :options="viewOptions"
            @clear="onFilter(undefined, undefined, false)"
          >
            <SelectField
              v-model="_customer"
              inputId="customer"
              :options="customerNames"
              optionValue="label"
              optionLabel="label"
              showClear
              :label="constants.customerFilter"
              class="w-full md:w-64"
            />
          </ListFilterBar>
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <Column class="w-[18%]" headerClass="hidden md:table-cell" bodyClass="hidden md:table-cell">
          <template #header>
            <span class="p-datatable-column-title">{{ constants.columns.number }}</span>
          </template>
          <template #body="{ data }">
            <p class="truncate">{{ data.number }}</p>
            <p class="truncate text-xs text-muted-color">{{ formatDate(data.date) }}</p>
          </template>
        </Column>
        <Column class="w-[50%] md:w-[46%]" bodyClass="truncate">
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.customer"
              :active="!!_customer"
              @clear="_customer = undefined"
            />
          </template>

          <template #body="{ data }">
            <!-- Sotto md data e numero non hanno colonna propria: stanno sopra il cliente, nello stesso ordine -->
            <div class="flex items-center gap-2">
              <AdminOnlyIcon v-if="_archived" />
              <div class="min-w-0 grow">
                <p class="truncate text-xs text-muted-color md:hidden">
                  {{ [data.number, formatDate(data.date)].filter(Boolean).join(' • ') }}
                </p>
                <p
                  v-if="data.customer"
                  class="truncate"
                  v-tooltip.top="data.customer"
                  v-tooltip-if-truncated
                >
                  {{ data.customer }}
                </p>
                <p v-if="data.customerCity" class="truncate text-xs text-muted-color">
                  {{ data.customerCity }}
                </p>
              </div>
            </div>
          </template>
        </Column>
        <Column
          class="w-[34%] md:w-[22%]"
          bodyClass="truncate"
          bodyStyle="text-align:right; padding-right:1.5rem"
          :pt="{ columnHeaderContent: { class: 'justify-end pr-4' } }"
          :header="constants.columns.amount"
        >
          <template #body="{ data }">
            <p v-if="data.amount">{{ formatCurrency(data.amount) }}</p>
          </template>
        </Column>
        <Column
          field="status"
          class="w-[16%] md:w-[14%]"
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
        <!-- I prodotti della ricevuta sono sempre visibili: nessun comando per comprimere.
             Ogni prodotto è una griglia con le stesse colonne della tabella: acquisto e prezzo stanno
             incolonnati sotto l'importo, il margine sotto lo stato -->
        <template #expansion="{ data }">
          <div v-if="data.items?.length" class="text-sm min-w-0">
            <div
              v-for="item in data.items"
              :key="item.id"
              class="relative isolate -mx-2 grid cursor-pointer grid-cols-[minmax(0,1fr)_34%_16%] items-baseline py-1 before:absolute before:content-[''] before:inset-x-1 before:inset-y-0 before:-z-10 before:rounded hover:before:bg-surface-100 md:grid-cols-[18%_minmax(0,1fr)_22%_14%] dark:hover:before:bg-surface-700"
              @click.stop="emit('productSelect', item.productId)"
            >
              <!-- Numero | categoria (piccola) sopra e "marca · descrizione" sotto -->
              <div class="flex items-center gap-4 px-2 md:contents">
                <span class="w-14 shrink-0 font-medium md:w-auto md:truncate md:px-2">{{
                  item.reference
                }}</span>
                <span class="min-w-0 grow md:px-2">
                  <span class="block truncate text-xs text-muted-color">{{ item.category }}</span>
                  <span
                    class="block truncate"
                    v-tooltip.top="itemLabel(item)"
                    v-tooltip-if-truncated
                    >{{ itemLabel(item) }}</span
                  >
                </span>
              </div>
              <span class="flex justify-between gap-2 pl-2 pr-6 tabular-nums md:max-lg:justify-end">
                <span class="text-xs text-muted-color md:max-lg:hidden">{{
                  constants.item.cost
                }}</span>
                {{ formatCurrency(item.cost) }}
              </span>
              <span></span>

              <!-- Dati di vendita (solo a prodotto venduto), nell'ordine: venduto il, scontrino, IVA, prezzo, margine.
                   Sotto md la riga si divide in due: data e scontrino, poi IVA e margine -->
              <template v-if="item.saleDate">
                <div class="min-w-0 px-2 text-xs text-muted-color md:col-start-2">
                  <div
                    class="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.6fr)] gap-x-4 md:grid"
                  >
                    <span class="truncate whitespace-nowrap"
                      >{{ constants.item.saleDate }} {{ item.saleDate }}</span
                    >
                    <span class="truncate whitespace-nowrap">
                      <template v-if="item.saleReceipt"
                        >{{ constants.item.receipt }} {{ item.saleReceipt }}</template
                      >
                    </span>
                    <span class="truncate whitespace-nowrap">
                      <template v-if="item.saleVat != null"
                        >{{ constants.item.vat }} {{ item.saleVat }}%</template
                      >
                    </span>
                  </div>
                  <div class="md:hidden">
                    <p class="truncate">
                      {{ constants.item.saleDate }} {{ item.saleDate
                      }}<template v-if="item.saleReceipt">
                        • {{ constants.item.receipt }} {{ item.saleReceipt }}</template
                      >
                    </p>
                    <p class="truncate tabular-nums">
                      <template v-if="item.saleVat != null"
                        >{{ constants.item.vat }} {{ item.saleVat }}% •
                      </template>
                      <span :class="marginClass(item)"
                        >{{ constants.item.margin }} {{ formatCurrency(item.margin) }}</span
                      >
                    </p>
                  </div>
                </div>
                <span
                  class="flex justify-between gap-2 pl-2 pr-6 text-xs tabular-nums text-muted-color md:max-lg:justify-end"
                >
                  <span class="md:max-lg:hidden">{{ constants.item.price }}</span>
                  <span>{{ formatCurrency(item.salePrice) }}</span>
                </span>
                <span
                  class="hidden truncate whitespace-nowrap px-2 text-xs tabular-nums md:block"
                  :class="marginClass(item)"
                >
                  <span class="hidden xl:inline">{{ constants.item.margin }}&nbsp;</span
                  >{{ formatCurrency(item.margin) }}
                </span>
              </template>
            </div>
          </div>
        </template>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import AdminOnlyIcon from '@/components/layout/AdminOnlyIcon.vue'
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
import type { UsedReceiptLight, UsedReceiptLightItem } from '@/types/usedReceipt'
import SelectField from '@/components/layout/fields/SelectField.vue'
import ListFilterBar from '@/components/layout/ListFilterBar.vue'

const constants = useUsedReceiptsTableConstants()

const {
  usedReceipts,
  archivedReceipts,
  totalArchived,
  totalDrafts,
  totalPending,
  loadUsedReceipts,
  loading,
} = useUsedReceiptsTable()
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
    status: { value: props.filter.status, matchMode: FilterMatchMode.EQUALS },
  }),
)

const _archived = computed({
  get: (): boolean => !!props.filter.archived && isAdmin,
  set: (value: boolean): void => onFilter(_customer.value, _status.value, value),
})

const listedReceipts = computed(() =>
  _archived.value ? archivedReceipts.value : usedReceipts.value,
)

// "Cognome Nome - Città": identifica il cliente anche in caso di omonimia
const customerLabel = (receipt: UsedReceiptLight) =>
  [receipt.customer, receipt.customerCity].filter(Boolean).join(' - ')

// Il filtro cliente non è legato a una colonna della tabella: si applica qui
const rows = computed(() =>
  _customer.value
    ? listedReceipts.value.filter((receipt) => customerLabel(receipt) === _customer.value)
    : listedReceipts.value,
)

// Nell'elenco delle eliminate lo stato mostrato è sempre "eliminata"
// Ogni ricevuta è un blocco unico (riga + prodotti) su fondo tenue; tra i blocchi c'è lo spazio bianco
const groupTint =
  '[&>td]:!bg-[color-mix(in_srgb,var(--p-surface-50)_45%,white)] dark:[&>td]:!bg-surface-800'
const receiptGroupPt = {
  table: {
    class: 'border-separate [&_td]:!border-b-0 [&_td]:bg-clip-padding',
    style: 'border-spacing: 0',
  },
  rowExpansion: {
    class: `hover:!bg-transparent ${groupTint} [&>td]:!pt-0 [&>td]:!pb-1 [&>td]:rounded-b-md`,
  },
}
const receiptRowClass = (data: UsedReceiptLight) => {
  const expanded = !!data.items?.length
  const corners = expanded
    ? '[&>td:first-child]:rounded-tl-md [&>td:last-child]:rounded-tr-md'
    : '[&>td:first-child]:rounded-l-md [&>td:last-child]:rounded-r-md'
  return `${groupTint} ${corners} [&>td]:!border-t-[0.5rem] [&>td]:!border-t-transparent [&>td]:!py-[0.5rem] hover:!bg-transparent hover:[&>td]:!bg-surface-100 dark:hover:[&>td]:!bg-surface-700`
}

const statusOf = (data: { status: string }) =>
  (_archived.value ? 'ARCHIVED' : data.status) as keyof typeof constants.status

const expandedRows = computed(() =>
  Object.fromEntries(
    rows.value.filter((receipt) => receipt.items?.length).map((receipt) => [receipt.id, true]),
  ),
)

const marginClass = (item: UsedReceiptLightItem) =>
  (item.margin ?? 0) < 0 ? 'text-red-500' : 'text-green-600'

const itemLabel = (item: UsedReceiptLightItem) =>
  [item.brand, item.description].filter(Boolean).join(' · ')

// Il filtro cliente offre i nomi presenti nell'elenco visualizzato
const customerNames = computed(() =>
  [...new Set(listedReceipts.value.map(customerLabel).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b))
    .map((label) => ({ label })),
)

const _customer = computed({
  get: (): string | undefined => props.filter.customer,
  set: (value?: string): void => onFilter(value, _status.value, _archived.value),
})

const _status = computed({
  get: (): string | undefined => props.filter.status,
  set: (value?: string): void => onFilter(_customer.value, value, _archived.value),
})

// Un solo filtro per la vista: bozze, confermate ed eliminate si escludono a vicenda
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
      icon: constants.status.DRAFT.icon,
      label: constants.status.DRAFT.label + ' (' + totalDrafts.value + ')',
      show: totalDrafts.value > 0,
    },
    {
      value: 'PENDING',
      severity: constants.status.PENDING.severity,
      icon: constants.status.PENDING.icon,
      label: constants.status.PENDING.label + ' (' + totalPending.value + ')',
      show: totalPending.value > 0,
    },
    {
      value: 'ARCHIVED',
      severity: constants.status.ARCHIVED.severity,
      icon: constants.status.ARCHIVED.icon,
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
