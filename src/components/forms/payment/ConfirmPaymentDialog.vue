<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="constants.title"
    class="w-full max-w-xl mx-4"
    @show="init"
  >
    <div class="grid gap-4 mt-2">
      <p class="font-medium truncate">{{ payment.description }}</p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputDateField
          v-model="form.paymentDate"
          inputId="confirmPaymentDate"
          :label="form_constants.paymentDate"
          :validation="validation.paymentDate"
        />
        <InputAmountField
          :modelValue="payment.amount"
          inputId="confirmAmount"
          :label="form_constants.amount"
          readonly
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PaymentSourceField
          v-model:method="form.paymentMethod"
          v-model:bank="form.bank"
          inputId="confirm"
          :banks
          :loading="banksLoading"
          :validation="{ method: validation.method, bank: validation.bank }"
        />
      </div>

      <TextAreaField
        v-model="form.notes"
        inputId="confirmNotes"
        :label="form_constants.notes"
        :rows="2"
      />

      <!-- Anteprima della riga che nasce nel brogliaccio -->
      <div>
        <p class="text-sm text-muted-color mb-2">{{ constants.preview }}</p>
        <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <template v-for="row in previewRows" :key="row.label">
            <span class="text-muted-color">{{ row.label }}</span>
            <span class="min-w-0 break-words tabular-nums">{{ row.value }}</span>
          </template>
        </div>
      </div>
    </div>

    <template #footer>
      <Button
        type="button"
        severity="secondary"
        :label="$t('buttons.close.label')"
        :icon="$t('buttons.close.icon')"
        :disabled="loading"
        @click="visible = false"
      />
      <Button
        type="button"
        :label="constants.accept"
        icon="pi pi-check"
        :loading
        @click="onConfirm"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Button, Dialog, useToast } from 'primevue'
import InputDateField from '@/components/layout/fields/InputDateField.vue'
import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import PaymentSourceField from '@/components/forms/payment/PaymentSourceField.vue'
import TextAreaField from '@/components/layout/fields/TextAreaField.vue'
import { useBanks } from '@/composables/useBanks'
import { confirmPayment } from '@/services/api/paymentService'
import { paymentTypesMap } from '@/types/ledgerEntry'
import { isManualPayment, type ConfirmPaymentInput, type Payment } from '@/types/payment'
import { formatCurrency } from '@/utils/currencyUtils'
import { formatDate } from '@/utils/dateUtils'
import { useErrorHandler } from '@/utils/errorHandler'
import { validatePaymentSource } from '@/utils/paymentSource'
import { usePaymentConstants } from '@/utils/i18nConstants'

const props = defineProps<{
  payment: Payment
  /** S/A della riga di brogliaccio per le rate: acconto se restano altre rate da pagare */
  paymentTypeHint?: 'DEPOSIT' | 'BALANCE'
}>()

const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ confirmed: [] }>()

const { form: form_constants, confirmDialog: constants } = usePaymentConstants()
const { banks, loading: banksLoading, loadBanks } = useBanks()
const { handleApiError } = useErrorHandler()
const toast = useToast()

const form = ref<ConfirmPaymentInput>({})
const loading = ref(false)
const submitted = ref(false)

const init = () => {
  submitted.value = false
  form.value = {
    paymentDate: new Date(),
    paymentMethod: props.payment.paymentMethod,
    bank: props.payment.bank,
    notes: props.payment.notes,
  }
}

const validation = computed(() => ({
  paymentDate: {
    valid: !submitted.value || !!form.value.paymentDate,
    message: form_constants.required,
  },
  ...validatePaymentSource(
    form.value.paymentMethod,
    form.value.bank,
    submitted.value,
    form_constants,
  ),
}))

const paymentType = computed(() =>
  isManualPayment(props.payment) ? props.payment.paymentType : props.paymentTypeHint,
)

const previewRows = computed(() => [
  { label: constants.ledgerDate, value: formatDate(form.value.paymentDate) ?? '-' },
  {
    label: constants.ledgerDescription,
    value: isManualPayment(props.payment)
      ? props.payment.description
      : `Pagato fatt. ${props.payment.supplier}`,
  },
  { label: constants.ledgerReason, value: props.payment.reason || '-' },
  {
    label: constants.ledgerBank,
    value: form.value.paymentMethod === 'BANK' ? (form.value.bank?.name ?? '-') : 'Cassa',
  },
  {
    label: constants.ledgerType,
    value: paymentType.value ? paymentTypesMap[paymentType.value].label : constants.balanceAuto,
  },
  { label: constants.ledgerAmount, value: `-${formatCurrency(props.payment.amount)}` },
  {
    label: constants.ledgerStatus,
    value: isManualPayment(props.payment) ? constants.statusCompleted : constants.statusPending,
  },
])

const onConfirm = async () => {
  submitted.value = true
  if (!Object.values(validation.value).every((field) => field.valid)) return
  loading.value = true
  try {
    await confirmPayment(props.payment.id!, form.value)
    toast.add({ severity: 'success', summary: constants.success, life: 3000 })
    visible.value = false
    emit('confirmed')
  } catch (error) {
    handleApiError(error)
  } finally {
    loading.value = false
  }
}

onMounted(loadBanks)
</script>
