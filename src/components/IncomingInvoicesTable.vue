<template>
  <Card>
    <template #content>
      <!-- TODO Da telefono fa un po' cagare -->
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
        :loading
        rowHover
        :globalFilterFields="['supplierId', 'status']"
        selectionMode="single"
        @rowSelect="onRowSelect"
      >
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <SelectField
              v-model="_supplierId"
              inputId="supplier"
              :options="suppliers"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="suppliersLoading"
              :label="constants.supplierFilter"
              class="w-64"
            />

            <ListFilterActions
              v-model="_view"
              :hasFilters="!!(_status || _supplierId || _archived)"
              :options="viewOptions"
              @clear="onFilter(undefined, undefined, false)"
            />
          </div>
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <Column
          class="w-[15%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.date"
          ><template #body="{ data }">{{ formatDate(data.date) }}</template></Column
        >
        <Column class="w-[84%] md:w-[38%]" bodyClass="truncate">
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.supplier"
              :active="!!_supplierId"
              @clear="_supplierId = undefined"
            />
          </template>

          <template #body="{ data }">
            <p
              v-if="data.supplierId"
              class="truncate"
              v-tooltip.top="getSupplierName(data.supplierId)"
              v-tooltip-if-truncated
            >
              {{ getSupplierName(data.supplierId) }}
            </p>
            <!-- Sotto md numero, data e importo non hanno colonna propria: vivono sotto il fornitore -->
            <p class="truncate text-xs text-muted-color md:hidden">
              {{
                [data.number, formatDate(data.date), data.amount && formatCurrency(data.amount)]
                  .filter(Boolean)
                  .join(' · ')
              }}
            </p>
          </template>
        </Column>
        <Column
          field="number"
          class="w-[19%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden truncate md:table-cell"
          :header="constants.columns.number"
        ></Column>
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
            <IconTag v-if="data" v-bind="statusOf(data)" />
          </template>
        </Column>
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
import { useIncomingInvoicesTable } from '@/composables/useIncomingInvoicesTable'
import { useIncomingInvoicesTableConstants } from '@/utils/i18nConstants'
import { useSuppliers } from '@/composables/useSuppliers'
import { useRoles } from '@/composables/useRoles'
import { FilterMatchMode } from '@primevue/core/api'
import { formatDate } from '@/utils/dateUtils'
import { formatCurrency } from '@/utils/currencyUtils'
import SelectField from '@/components/layout/fields/SelectField.vue'
import ListFilterActions from '@/components/layout/ListFilterActions.vue'

const constants = useIncomingInvoicesTableConstants()

const {
  incomingInvoices,
  archivedInvoices,
  totalArchived,
  totalDrafts,
  loadIncomingInvoices,
  loading,
} = useIncomingInvoicesTable()
const { isAdmin } = useRoles()

const { suppliers, loadSuppliers, loading: suppliersLoading } = useSuppliers()

const props = defineProps<{
  filter: {
    page: number
    size: number
    first: number
    supplierId?: number
    status?: string
    archived?: boolean
  }
}>()

const emit = defineEmits<{
  page: [page: number, size: number]
  rowSelect: [id?: number, edit?: boolean]
  filter: [supplierId?: number, status?: string, archived?: boolean]
}>()

// Carica la tabella al primo caricamento della pagina
onMounted(() => {
  loadSuppliers()
  loadIncomingInvoices()
})

const suppliersMap = computed(() => {
  const map = new Map<number, string>()
  suppliers.value.forEach((supplier) => {
    if (supplier.id && supplier.name) {
      map.set(supplier.id, supplier.name)
    }
  })
  return map
})

const getSupplierName = (supplierId?: number): string | undefined => {
  return supplierId ? suppliersMap.value.get(supplierId) : undefined
}

const onRowSelect = (data: DataTableRowSelectEvent): void => {
  emit('rowSelect', data.data.id, false)
}

const filters = computed((): DataTableFilterMeta => {
  return {
    supplierId: { value: props.filter.supplierId, matchMode: FilterMatchMode.EQUALS },
    status: { value: props.filter.status, matchMode: FilterMatchMode.EQUALS },
  }
})

const _archived = computed({
  get: (): boolean => !!props.filter.archived && isAdmin,
  set: (value: boolean): void => onFilter(_supplierId.value, _status.value, value),
})

const statusOf = (data: { status: string }) => {
  if (_archived.value) return constants.archived
  if (data.status === 'DRAFT') return constants.draft
  if (data.status === 'COMPLETED') return constants.completed
  return constants.other
}

const rows = computed(() => (_archived.value ? archivedInvoices.value : incomingInvoices.value))

const _supplierId = computed({
  get: (): number | undefined => props.filter.supplierId,
  set: (value?: number): void => onFilter(value, _status.value, _archived.value),
})

const _status = computed({
  get: (): string | undefined => props.filter.status,
  set: (value?: string): void => onFilter(_supplierId.value, value, _archived.value),
})

// Un solo filtro per la vista: bozze/da confermare ed eliminate si escludono a vicenda
const _view = computed({
  get: (): string | undefined => (_archived.value ? 'ARCHIVED' : _status.value || undefined),
  set: (v?: string): void =>
    onFilter(_supplierId.value, v && v !== 'ARCHIVED' ? v : undefined, v === 'ARCHIVED'),
})

const viewOptions = computed(() =>
  [
    {
      value: 'DRAFT',
      severity: constants.draft.severity,
      label: constants.draft.label + ' (' + totalDrafts.value + ')',
      show: totalDrafts.value > 0,
    },
    {
      value: 'ARCHIVED',
      severity: constants.archived.severity,
      label: constants.archived.label + ' (' + totalArchived.value + ')',
      show: isAdmin && totalArchived.value > 0,
    },
  ].filter((option) => option.show || option.value === _view.value),
)

const onPage = (event: DataTablePageEvent): void => {
  const rows = event.rows
  const page = event.first / rows
  emit('page', page, rows)
}

const onFilter = (supplierId?: number, status?: string, archived?: boolean): void => {
  emit('filter', supplierId, status, archived)
}
</script>
