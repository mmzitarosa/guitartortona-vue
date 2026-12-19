<template>
  <Card>
    <template #content>
      <DataTable
        :pt="spacedRowsPt"
        :rowClass="() => spacedRowClass"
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
          <ListFilterBar
            v-model="_view"
            :hasFilters="!!(_status || _supplierId || _archived)"
            :options="viewOptions"
            @clear="onFilter(undefined, undefined, false)"
          >
            <SelectField
              v-model="_supplierId"
              inputId="supplier"
              :options="suppliers"
              optionValue="id"
              optionLabel="name"
              showClear
              :loading="suppliersLoading"
              :label="constants.supplierFilter"
              class="w-full md:w-64"
            />
          </ListFilterBar>
        </template>
        <template #empty>{{ constants.empty }}</template>
        <template #loading>{{ constants.loading }}</template>
        <Column class="w-[16%]" headerClass="hidden md:table-cell" bodyClass="hidden md:table-cell">
          <template #header>
            <span class="p-datatable-column-title">{{ constants.columns.invoice }}</span>
          </template>
          <template #body="{ data }">
            <p class="truncate">{{ data.number }}</p>
            <p class="truncate text-xs text-muted-color">{{ formatDate(data.date) }}</p>
          </template>
        </Column>
        <Column class="w-[50%] md:w-[36%]" bodyClass="truncate">
          <template #header>
            <FilterColumnHeader
              :label="constants.columns.supplier"
              :active="!!_supplierId"
              @clear="_supplierId = undefined"
            />
          </template>

          <template #body="{ data }">
            <!-- Sotto md data e numero non hanno colonna propria: stanno sopra il fornitore, nello stesso ordine -->
            <div class="flex items-center gap-2">
              <AdminOnlyIcon v-if="_archived" />
              <div class="min-w-0 grow">
                <p class="truncate text-xs text-muted-color md:hidden">
                  {{ [data.number, formatDate(data.date)].filter(Boolean).join(' • ') }}
                </p>
                <p
                  v-if="data.supplierId"
                  class="truncate"
                  v-tooltip.top="getSupplierName(data.supplierId)"
                  v-tooltip-if-truncated
                >
                  {{ getSupplierName(data.supplierId) }}
                </p>
              </div>
            </div>
          </template>
        </Column>
        <Column
          class="w-[12%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="constants.columns.quantity"
          bodyStyle="text-align:right"
          :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        >
          <template #body="{ data }">{{ data.quantity }}</template>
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
            <IconTag v-if="data" v-bind="statusOf(data)" />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import AdminOnlyIcon from '@/components/layout/AdminOnlyIcon.vue'
import { spacedRowClass, spacedRowsPt } from '@/utils/tableRows'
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
import ListFilterBar from '@/components/layout/ListFilterBar.vue'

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
      icon: constants.draft.icon,
      label: constants.draft.label + ' (' + totalDrafts.value + ')',
      show: totalDrafts.value > 0,
    },
    {
      value: 'ARCHIVED',
      severity: constants.archived.severity,
      icon: constants.archived.icon,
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
