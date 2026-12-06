<template>
  <Card class="mt-4">
    <template #title>{{ constants.invoice.title }}</template>
    <template #subtitle>{{ constants.invoice.subtitle }}</template>
    <template #content>
      <Message v-if="sumMismatch" severity="warn" icon="pi pi-exclamation-triangle" class="mb-4">
        {{ constants.invoice.sumWarning(formatCurrency(sum)!, formatCurrency(invoice.amount)!) }}
      </Message>

      <!-- Sezione di inserimento/modifica, come per i prodotti della fattura -->
      <div v-if="canAdd || formOpen" class="w-full flex items-center justify-center">
        <Fieldset :legend="constants.invoice.legend" :class="formOpen ? 'w-full md:max-w-3/4' : ''">
          <PaymentForm
            v-if="formOpen"
            :key="paymentId ?? 'new'"
            v-model:dirty="formDirty"
            :paymentId
            :invoiceId="invoice.id"
            embedded
            :locked="!canAdd"
            @done="onDone"
            @close="onClose"
            @changed="load"
          />
          <div v-else class="flex items-center justify-center gap-2">
            <Button
              v-if="!payments.length"
              type="button"
              severity="secondary"
              :label="constants.invoice.generate"
              icon="pi pi-calendar-plus"
              @click="generateVisible = true"
            />
            <Button
              type="button"
              severity="secondary"
              :label="constants.invoice.add"
              icon="pi pi-plus"
              @click="add"
            />
          </div>
        </Fieldset>
      </div>

      <DataTable
        v-if="payments.length"
        class="table-dense mt-6"
        tableStyle="table-layout: fixed"
        :value="payments"
        dataKey="id"
        :loading
        rowHover
        selectionMode="single"
        :rowClass
        :pt="spacedRowsPt"
        @rowSelect="(e: DataTableRowSelectEvent) => open(e.data)"
      >
        <Column class="w-[28%]" :header="constants.invoice.columns.dueDate" bodyClass="truncate">
          <template #body="{ data }">{{ formatDate(data.dueDate) }}</template>
        </Column>
        <Column class="w-[32%]" :header="constants.invoice.columns.method" bodyClass="truncate">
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
          class="w-[24%]"
          :header="constants.invoice.columns.amount"
          bodyClass="truncate"
          bodyStyle="text-align:right"
          :pt="{ columnHeaderContent: { class: 'justify-end' } }"
        >
          <template #body="{ data }">{{ formatCurrency(data.amount) }}</template>
        </Column>
        <Column
          class="w-[16%]"
          :header="constants.invoice.columns.status"
          bodyStyle="text-align:center"
          :pt="{ columnHeaderContent: { class: 'justify-center' } }"
        >
          <template #body="{ data }">
            <IconTag v-if="constants.status[data.status]" v-bind="constants.status[data.status]" />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>

  <GenerateInstallmentsDialog
    v-if="invoice.id !== undefined"
    v-model:visible="generateVisible"
    :invoice
    :invoiceId="invoice.id"
    @changed="load"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  Button,
  Card,
  Column,
  DataTable,
  Fieldset,
  Message,
  type DataTableRowSelectEvent,
} from 'primevue'
import PaymentForm from '@/components/forms/payment/PaymentForm.vue'
import GenerateInstallmentsDialog from '@/components/forms/payment/GenerateInstallmentsDialog.vue'
import IconTag from '@/components/layout/IconTag.vue'
import { useConfirmDialog } from '@/composables/useConfirmDialog'
import { useRoles } from '@/composables/useRoles'
import { getInvoicePayments } from '@/services/api/paymentService'
import type { IncomingInvoice } from '@/types/incomingInvoice'
import { paymentMethodsMap } from '@/types/ledgerEntry'
import type { Payment } from '@/types/payment'
import { formatCurrency } from '@/utils/currencyUtils'
import { formatDate } from '@/utils/dateUtils'
import { useErrorHandler } from '@/utils/errorHandler'
import { useConfirmDialogConstants, usePaymentConstants } from '@/utils/i18nConstants'
import { hoverTint, roundedRowClass, spacedRowsPt } from '@/utils/tableRows'

const props = defineProps<{ invoice: IncomingInvoice; editable?: boolean }>()

const constants = usePaymentConstants()
const cancelConstants = useConfirmDialogConstants()
const confirmDialog = useConfirmDialog()
const { canEdit } = useRoles()
const { handleApiError } = useErrorHandler()

const payments = ref<Payment[]>([])
const loading = ref(false)
const generateVisible = ref(false)
const formOpen = ref(false)
const paymentId = ref<number>()
const formDirty = ref(false)

// Come per i prodotti, aggiungere è possibile solo in modifica della fattura
const canAdd = computed(() => props.editable && canEdit && !props.invoice.archived)

const sum = computed(() => payments.value.reduce((total, p) => total + (p.amount ?? 0), 0))
// Differenza non bloccante: solo un avviso
const sumMismatch = computed(
  () =>
    payments.value.length > 0 &&
    props.invoice.amount !== undefined &&
    Math.abs(sum.value - props.invoice.amount) > 0.005,
)

const rowClass = () => `${roundedRowClass} ${hoverTint}`

const load = async () => {
  if (props.invoice.id === undefined) return
  loading.value = true
  try {
    payments.value = await getInvoicePayments(props.invoice.id)
  } catch (error) {
    handleApiError(error)
  } finally {
    loading.value = false
  }
}

// Con modifiche non salvate chiede conferma, come per i prodotti
const discardChanges = async () => {
  if (!formOpen.value || !formDirty.value) return true
  const dialog = cancelConstants.cancelDialog
  const confirmed = await confirmDialog.require<boolean>({
    header: dialog.title,
    message: dialog.message,
    icon: dialog.icon,
    acceptLabel: dialog.acceptLabel,
    rejectLabel: dialog.rejectLabel,
    accept: () => true,
  })
  return !!confirmed
}

const openForm = async (id?: number) => {
  if (!(await discardChanges())) return
  paymentId.value = id
  formOpen.value = true
}

const closeForm = () => {
  formOpen.value = false
  formDirty.value = false
}

const onClose = async () => {
  if (await discardChanges()) closeForm()
}

const open = (payment: Payment) => openForm(payment.id)

const add = () => openForm()

const onDone = async () => {
  closeForm()
  await load()
}

onMounted(load)
// Confermare la fattura abilita la conferma delle rate
watch(() => [props.invoice.id, props.invoice.status, props.invoice.archived], load)
</script>
