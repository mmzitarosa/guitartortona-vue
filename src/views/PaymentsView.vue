<template>
  <Card>
    <template #content>
      <DataTable
        class="table-dense"
        tableStyle="table-layout: fixed"
        :value="payments"
        dataKey="id"
        lazy
        paginator
        :rows="size"
        :first="page * size"
        :totalRecords="total"
        :loading
        rowHover
        selectionMode="single"
        :rowClass
        :pt="spacedRowsPt"
        @page="onPage"
        @rowSelect="(e: DataTableRowSelectEvent) => open(e.data)"
      >
        <template #header>
          <ListFilterBar :hasFilters="false">
            <template #state>
              <Button
                v-if="canEdit"
                type="button"
                severity="secondary"
                icon="pi pi-plus"
                :label="constants.list.manual"
                class="max-md:w-full"
                @click="add"
              />
            </template>
          </ListFilterBar>
        </template>
        <template #empty>{{ constants.list.empty }}</template>
        <template #loading>{{ constants.list.loading }}</template>

        <Column
          class="w-[31%] md:w-[13%]"
          :header="constants.list.columns.dueDate"
          bodyClass="truncate !px-2"
        >
          <template #body="{ data }">{{ formatDate(data.dueDate) }}</template>
        </Column>
        <Column
          class="w-[25%] md:w-[20%]"
          :header="constants.list.columns.invoice"
          bodyClass="truncate !px-2"
        >
          <template #body="{ data }">
            <template v-if="data.invoiceId !== undefined">
              <p class="truncate">{{ data.invoiceNumber }}</p>
              <p class="truncate text-xs text-muted-color">
                {{ formatDate(data.invoiceDate)
                }}<span class="md:hidden"> {{ data.supplier }}</span>
              </p>
            </template>
            <template v-else>
              <p class="truncate">{{ data.description }}</p>
              <p class="truncate text-xs text-muted-color">{{ data.reason }}</p>
            </template>
          </template>
        </Column>
        <Column
          class="w-[21%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell truncate"
          :header="constants.list.columns.supplier"
        >
          <template #body="{ data }">{{ data.supplier }}</template>
        </Column>
        <Column
          class="w-[18%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="constants.list.columns.bank"
        >
          <template #body="{ data }">
            <span class="flex items-center gap-2 min-w-0">
              <i
                v-if="data.paymentMethod"
                :class="paymentMethodsMap[data.paymentMethod].icon"
                class="shrink-0"
                v-tooltip.top="paymentMethodsMap[data.paymentMethod].label"
              ></i>
              <span class="truncate">{{ data.bank?.name }}</span>
            </span>
          </template>
        </Column>
        <Column
          class="w-[26%] md:w-[16%]"
          :header="constants.list.columns.amount"
          bodyClass="truncate !px-2"
          bodyStyle="text-align:right"
          :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        >
          <template #body="{ data }">{{ formatCurrency(data.amount) }}</template>
        </Column>
        <Column class="w-[18%] md:w-[12%]" bodyStyle="text-align:center">
          <!-- L'imbuto pieno indica che si vedono solo le scadenze da pagare; un clic alterna da pagare e tutte -->
          <template #header>
            <FilterColumnHeader
              :label="constants.list.columns.status"
              :active="unpaidOnly"
              centered
              activatable
              v-tooltip.top="constants.list.unpaidOnly"
              @activate="unpaidOnly = true"
              @clear="unpaidOnly = false"
            />
          </template>
          <template #body="{ data }">
            <IconTag v-if="constants.status[data.status]" v-bind="constants.status[data.status]" />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Card, Column, DataTable, type DataTableRowSelectEvent } from 'primevue'
import FilterColumnHeader from '@/components/layout/FilterColumnHeader.vue'
import IconTag from '@/components/layout/IconTag.vue'
import ListFilterBar from '@/components/layout/ListFilterBar.vue'
import { useRoles } from '@/composables/useRoles'
import { getPayments } from '@/services/api/paymentService'
import { paymentMethodsMap } from '@/types/ledgerEntry'
import type { Payment } from '@/types/payment'
import { formatCurrency } from '@/utils/currencyUtils'
import { formatDate } from '@/utils/dateUtils'
import { useErrorHandler } from '@/utils/errorHandler'
import { usePaymentConstants } from '@/utils/i18nConstants'
import { hoverTint, roundedRowClass, spacedRowsPt } from '@/utils/tableRows'

const constants = usePaymentConstants()
const { canEdit } = useRoles()
const router = useRouter()
const { handleApiError } = useErrorHandler()

const payments = ref<Payment[]>([])
const total = ref(0)
const page = ref(0)
const size = 15
const unpaidOnly = ref(true)
const loading = ref(false)

// Il colore sta sulle celle, così gli angoli della riga seguono il raggio della card
const rowClass = (p: Payment) => {
  const tint =
    p.status === 'OVERDUE'
      ? '[&>td]:!bg-red-500/10 hover:[&>td]:!bg-red-500/20'
      : p.status === 'DUE_SOON'
        ? '[&>td]:!bg-amber-500/10 hover:[&>td]:!bg-amber-500/20'
        : hoverTint
  return `${roundedRowClass} ${tint}`
}

const load = async () => {
  loading.value = true
  try {
    const result = await getPayments(!unpaidOnly.value, page.value, size)
    payments.value = result.content
    total.value = result.totalElements
  } catch (error) {
    handleApiError(error)
  } finally {
    loading.value = false
  }
}

const onPage = (event: { page: number }) => {
  page.value = event.page
  load()
}

const open = (payment: Payment) => router.push({ name: 'payment', params: { id: payment.id } })

const add = () => router.push({ name: 'addPayment' })

watch(unpaidOnly, () => {
  page.value = 0
  load()
})
onMounted(load)
</script>
