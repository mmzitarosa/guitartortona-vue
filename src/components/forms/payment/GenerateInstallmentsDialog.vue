<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="constants.generate.title"
    class="w-full mx-4 transition-[max-width] duration-300"
    :class="rows.length ? 'max-w-4xl' : 'max-w-xl'"
    @show="init"
  >
    <InputTextField
      v-model="terms"
      inputId="paymentTerms"
      :label="constants.generate.terms"
      :placeholder="constants.generate.termsHint"
      :validation="{ valid: !terms || plan.length > 0, message: constants.generate.invalidTerms }"
      class="mt-2"
      @update:modelValue="regenerate"
    />

    <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <PaymentSourceField
        v-model:method="method"
        v-model:bank="bank"
        inputId="generated"
        :banks
        :loading="banksLoading"
        :validation="{ method: validation.method, bank: validation.bank }"
      />
    </div>

    <div
      v-for="(row, i) in rows"
      :key="i"
      class="mt-4 grid grid-cols-1 items-center gap-4 md:grid-cols-2"
    >
      <div class="flex items-center gap-4">
        <span class="w-6 shrink-0 text-muted-color text-center tabular-nums">{{ i + 1 }}</span>
        <div class="min-w-0 flex-1">
          <InputDateField
            v-model="row.dueDate"
            :inputId="`generatedDueDate${i}`"
            :label="constants.form.dueDate"
          />
        </div>
      </div>
      <InputAmountField
        :modelValue="row.amount"
        :inputId="`generatedAmount${i}`"
        :label="constants.form.amount"
        :validation="{
          valid: !submitted || (row.amount ?? 0) > 0,
          message: constants.form.amountInvalid,
        }"
        @update:modelValue="(value: number | undefined) => onAmount(i, value)"
      />
    </div>

    <template #footer>
      <div class="flex justify-between items-center w-full">
        <Button
          type="button"
          severity="secondary"
          :label="$t('buttons.cancel.label')"
          :icon="$t('buttons.cancel.icon')"
          @click="visible = false"
        />
        <Button
          v-if="rows.length"
          type="button"
          :label="constants.generate.confirm"
          icon="pi pi-check"
          :loading
          @click="onSubmit"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Button, Dialog, useToast } from 'primevue'
import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import InputDateField from '@/components/layout/fields/InputDateField.vue'
import PaymentSourceField from '@/components/forms/payment/PaymentSourceField.vue'
import InputTextField from '@/components/layout/fields/InputTextField.vue'
import { useBanks } from '@/composables/useBanks'
import { createInstallment } from '@/services/api/paymentService'
import type { IncomingInvoice } from '@/types/incomingInvoice'
import type { Payment } from '@/types/payment'
import { useErrorHandler } from '@/utils/errorHandler'
import { usePaymentConstants } from '@/utils/i18nConstants'
import { validatePaymentSource } from '@/utils/paymentSource'
import { buildInstallmentPlan, splitAmount } from '@/utils/paymentTerms'

/** Riga proposta: finché non è toccata dall'utente segue i calcoli automatici */
interface Row extends Payment {
  amountTouched?: boolean
}

const props = defineProps<{ invoice: IncomingInvoice; invoiceId: number }>()
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ changed: [] }>()

const constants = usePaymentConstants()
const { banks, loading: banksLoading, loadBanks } = useBanks()
const { handleApiError } = useErrorHandler()
const toast = useToast()

const terms = ref<string>()
const rows = ref<Row[]>([])
const method = ref<Payment['paymentMethod']>()
const bank = ref<Payment['bank']>()
const loading = ref(false)
const submitted = ref(false)

const plan = computed(() =>
  props.invoice.date && props.invoice.amount
    ? buildInstallmentPlan(props.invoice.date, props.invoice.amount, terms.value ?? '')
    : [],
)

const init = () => {
  terms.value = undefined
  method.value = undefined
  bank.value = undefined
  rows.value = []
  submitted.value = false
}

const regenerate = () => {
  rows.value = plan.value.map((p) => ({ ...p }))
}

// Cambio manuale: le rate successive non toccate si ricalcolano sul residuo
const onAmount = (index: number, value?: number) => {
  rows.value[index].amount = value
  rows.value[index].amountTouched = true
  const following = rows.value.filter((r, i) => i > index && !r.amountTouched)
  const fixed = rows.value.reduce(
    (sum, r, i) => (i <= index || r.amountTouched ? sum + (r.amount ?? 0) : sum),
    0,
  )
  const shares = splitAmount(Math.max(0, (props.invoice.amount ?? 0) - fixed), following.length)
  following.forEach((r, i) => (r.amount = shares[i]))
}

const validation = computed(() =>
  validatePaymentSource(method.value, bank.value, submitted.value, constants.form),
)

const onSubmit = async () => {
  submitted.value = true
  const valid = rows.value.every((r) => (r.amount ?? 0) > 0 && !!r.dueDate)
  if (!valid || !validation.value.method.valid || !validation.value.bank.valid) return
  loading.value = true
  try {
    for (const row of rows.value) {
      const payment: Row = { ...row, paymentMethod: method.value, bank: bank.value }
      delete payment.amountTouched
      await createInstallment(props.invoiceId, payment)
    }
    toast.add({ severity: 'success', summary: constants.dialogs.saved, life: 3000 })
    visible.value = false
    emit('changed')
  } catch (error) {
    handleApiError(error)
    emit('changed')
  } finally {
    loading.value = false
  }
}

onMounted(loadBanks)
</script>
