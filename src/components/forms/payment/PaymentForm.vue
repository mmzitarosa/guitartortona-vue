<template>
  <div>
    <ProgressBar
      :mode="loading ? 'indeterminate' : 'determinate'"
      class="mt-2 max-h-[1px]"
    ></ProgressBar>

    <Message
      v-if="payment?.ledgerAlignment"
      severity="warn"
      icon="pi pi-exclamation-triangle"
      class="mt-4"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span>{{ constants.ledgerAlignment.notice.UPDATE }}</span>
        <Button
          type="button"
          link
          class="!p-0 underline"
          :label="constants.ledgerAlignment.review"
          @click="alignmentVisible = true"
        />
      </div>
    </Message>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-6">
      <div v-if="!manual" class="md:col-span-2 flex items-center justify-between gap-2 min-w-0">
        <p class="font-medium truncate">{{ form.description }}</p>
        <Button
          v-if="!embedded && invoiceId !== undefined"
          type="button"
          text
          icon="pi pi-external-link"
          :label="constants.form.invoiceLink"
          class="shrink-0"
          @click="router.push({ name: 'incomingInvoice', params: { id: invoiceId } })"
        />
      </div>

      <InputDateField
        v-model="form.dueDate"
        inputId="paymentDueDate"
        :label="constants.form.dueDate"
        :readonly
        :validation="validation.dueDate"
      />
      <div class="hidden md:block"></div>

      <template v-if="manual">
        <TextAreaField
          v-model="form.description"
          inputId="paymentDescription"
          :rows="3"
          :label="constants.form.description"
          :readonly
          :validation="validation.description"
        />
        <InputTextField
          v-model="form.reason"
          inputId="paymentReason"
          :label="constants.form.reason"
          :readonly
        />

        <SelectButtonField
          v-model="form.paymentType"
          inputId="paymentType"
          :options="paymentTypes"
          optionValue="value"
          optionLabel="label"
          :readonly
        />
        <div class="hidden md:block"></div>
      </template>

      <PaymentSourceField
        v-model:method="form.paymentMethod"
        v-model:bank="form.bank"
        inputId="payment"
        :banks
        :loading="banksLoading"
        :readonly
        :validation="{ method: validation.method, bank: validation.bank }"
      />

      <div class="hidden md:block"></div>
      <InputAmountField
        v-model="form.amount"
        inputId="paymentAmount"
        :label="constants.form.amount"
        :readonly
        :validation="validation.amount"
      />

      <div v-if="manual" class="md:col-span-2">
        <TextAreaField
          v-model="form.notes"
          inputId="paymentNotes"
          :label="constants.form.notes"
          :rows="2"
          :readonly
        />
      </div>

      <div v-if="paid" class="md:col-span-2 flex items-center justify-between gap-2 min-w-0">
        <p class="text-sm text-muted-color">
          {{ constants.form.paymentDate }}: {{ formatDate(payment?.paymentDate) }}
        </p>
        <Button
          v-if="payment?.ledgerEntryId && canEdit"
          type="button"
          size="small"
          text
          icon="pi pi-book"
          :label="constants.ledgerAlignment.openLedger"
          class="shrink-0"
          @click="openLedger"
        />
      </div>
    </div>

    <div class="flex justify-between items-center w-full mt-6">
      <div class="flex gap-2">
        <Button
          v-if="pristine && existing"
          type="button"
          severity="secondary"
          :label="$t('buttons.close.label')"
          :icon="$t('buttons.close.icon')"
          @click="emit('close')"
        />
        <Button
          v-else
          type="button"
          severity="secondary"
          :label="$t('buttons.cancel.label')"
          :icon="$t('buttons.cancel.icon')"
          @click="emit('close')"
        />
        <Button
          v-if="dirty"
          type="button"
          icon="pi pi-undo"
          severity="secondary"
          variant="text"
          rounded
          :aria-label="$t('common.labels.reset')"
          @click="init"
        />
      </div>
      <div class="flex flex-wrap justify-end gap-2">
        <Button
          v-if="existing && permissions.remove && !locked"
          type="button"
          rounded
          text
          icon="pi pi-trash"
          severity="secondary"
          :aria-label="constants.actions.remove"
          v-tooltip.top="constants.actions.remove"
          @click="onRemove"
        />
        <Button
          v-if="existing && permissions.unconfirm"
          type="button"
          text
          severity="danger"
          :label="constants.actions.unconfirm"
          icon="pi pi-undo"
          @click="onUnconfirm"
        />
        <Button
          v-if="!readonly && (dirty || !existing)"
          type="button"
          :label="existing ? $t('buttons.update.label') : $t('buttons.save.label')"
          :icon="existing ? $t('buttons.update.icon') : $t('buttons.save.icon')"
          :loading="saving"
          @click="onSubmit"
        />
        <Button
          v-if="existing && permissions.confirm && pristine"
          type="button"
          :label="constants.actions.confirm"
          icon="pi pi-check"
          @click="confirmVisible = true"
        />
      </div>
    </div>
  </div>

  <ConfirmPaymentDialog
    v-if="existing && payment"
    v-model:visible="confirmVisible"
    :payment
    :paymentTypeHint
    @confirmed="onConfirmed"
  />
  <LedgerAlignmentDialog
    v-model:visible="alignmentVisible"
    subject="payment"
    :alignment="payment?.ledgerAlignment"
    :loading="aligning"
    @align="onLedgerChoice('ALIGN')"
    @ignore="onLedgerChoice('IGNORE')"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Message, ProgressBar, useToast } from 'primevue'
import LedgerAlignmentDialog from '@/components/forms/LedgerAlignmentDialog.vue'
import ConfirmPaymentDialog from '@/components/forms/payment/ConfirmPaymentDialog.vue'
import PaymentSourceField from '@/components/forms/payment/PaymentSourceField.vue'
import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import InputDateField from '@/components/layout/fields/InputDateField.vue'
import InputTextField from '@/components/layout/fields/InputTextField.vue'
import SelectButtonField from '@/components/layout/fields/SelectButtonField.vue'
import TextAreaField from '@/components/layout/fields/TextAreaField.vue'
import { useBanks } from '@/composables/useBanks'
import { useConfirmDialog } from '@/composables/useConfirmDialog'
import { useRoles } from '@/composables/useRoles'
import {
  alignPaymentLedger,
  archivePayment,
  createInstallment,
  createManualPayment,
  deletePayment,
  getInvoicePayments,
  getPayment,
  ignorePaymentLedger,
  unconfirmPayment,
  updateInstallment,
  updateManualPayment,
} from '@/services/api/paymentService'
import type { LedgerChoice } from '@/types/ledgerAlignment'
import { paymentTypes } from '@/types/ledgerEntry'
import { isManualPayment, type Payment } from '@/types/payment'
import { formatDate } from '@/utils/dateUtils'
import { useErrorHandler } from '@/utils/errorHandler'
import { validatePaymentSource } from '@/utils/paymentSource'
import { usePaymentConstants } from '@/utils/i18nConstants'

/**
 * Form di scadenza manuale o rata di fattura: senza `paymentId` ne crea una nuova
 * (una rata se c'è `invoiceId`). Usato sia nella pagina della scadenza sia nella sezione della fattura.
 */
const props = defineProps<{
  paymentId?: number
  invoiceId?: number
  embedded?: boolean
  locked?: boolean
}>()
const emit = defineEmits<{ done: []; close: []; changed: [] }>()
const title = defineModel<string>('title')
const unsaved = defineModel<boolean>('dirty')

const router = useRouter()
const constants = usePaymentConstants()
const { banks, loading: banksLoading, loadBanks } = useBanks()
const { paymentPermissions, canEdit, isAdmin } = useRoles()
const { handleApiError } = useErrorHandler()
const confirmDialog = useConfirmDialog()
const toast = useToast()

const payment = ref<Payment>()
const form = ref<Payment>({})
const original = ref('')
const loading = ref(false)
const saving = ref(false)
const submitted = ref(false)
const confirmVisible = ref(false)
const alignmentVisible = ref(false)
const aligning = ref(false)
// Dopo la modifica di un pagamento non allineato la pagina si chiude alla scelta dell'admin
const leaveAfterAlignment = ref(false)
const paymentTypeHint = ref<'DEPOSIT' | 'BALANCE'>()

const existing = computed(() => props.paymentId !== undefined)
const invoiceId = computed(() => payment.value?.invoiceId ?? props.invoiceId)
const manual = computed(() =>
  existing.value
    ? !!payment.value && isManualPayment(payment.value)
    : props.invoiceId === undefined,
)
const paid = computed(() => !!payment.value?.paymentDate)
const permissions = computed(() =>
  payment.value
    ? paymentPermissions(payment.value, { status: payment.value.invoiceStatus })
    : { edit: !existing.value, confirm: false, unconfirm: false, remove: false },
)
// Con la fattura in sola visualizzazione restano possibili solo conferma e annullo conferma
const readonly = computed(() => props.locked || !permissions.value.edit)

watchEffect(() => {
  if (manual.value)
    title.value = existing.value ? constants.form.titleManual : constants.form.titleManualNew
  else
    title.value = existing.value
      ? constants.form.titleInstallment
      : constants.form.titleInstallmentNew
})

const snapshot = (value: Payment) =>
  JSON.stringify({ ...value, dueDate: formatDate(value.dueDate) })
const dirty = computed(() => snapshot(form.value) !== original.value)
const pristine = computed(() => !dirty.value)
watchEffect(() => (unsaved.value = dirty.value))

const init = () => {
  submitted.value = false
  form.value = payment.value
    ? { ...payment.value }
    : { paymentType: manual.value ? 'BALANCE' : undefined }
  original.value = snapshot(form.value)
}

const validation = computed(() => {
  const check = (valid: boolean, message: string) => ({
    valid: !submitted.value || valid,
    message,
  })
  const required = constants.form.required
  return {
    description: check(!!form.value.description?.trim(), required),
    dueDate: check(!!form.value.dueDate, required),
    ...validatePaymentSource(
      form.value.paymentMethod,
      form.value.bank,
      submitted.value,
      constants.form,
    ),
    amount: check((form.value.amount ?? 0) > 0, constants.form.amountInvalid),
  }
})

const isValid = computed(() =>
  Object.entries(validation.value).every(
    ([key, field]) => (key === 'description' && !manual.value) || field.valid,
  ),
)

// Conferma di una rata: acconto se ne restano altre da pagare, altrimenti saldo
const loadTypeHint = async () => {
  if (!payment.value || isManualPayment(payment.value)) return
  const siblings = await getInvoicePayments(payment.value.invoiceId!)
  paymentTypeHint.value = siblings.some((p) => p.id !== payment.value!.id && !p.paymentDate)
    ? 'DEPOSIT'
    : 'BALANCE'
}

const load = async () => {
  if (props.paymentId === undefined) return init()
  loading.value = true
  try {
    payment.value = await getPayment(props.paymentId)
    init()
    await loadTypeHint()
  } catch (error) {
    handleApiError(error)
  } finally {
    loading.value = false
  }
}

const onSubmit = async () => {
  submitted.value = true
  if (!isValid.value) return
  saving.value = true
  try {
    let saved: Payment | undefined
    if (props.paymentId !== undefined) {
      saved = await (manual.value
        ? updateManualPayment(props.paymentId, form.value)
        : updateInstallment(props.paymentId, form.value))
    } else if (manual.value) {
      await createManualPayment(form.value)
    } else {
      await createInstallment(props.invoiceId!, form.value)
    }
    toast.add({ severity: 'success', summary: constants.dialogs.saved, life: 3000 })
    if (isAdmin && saved?.ledgerAlignment) {
      payment.value = saved
      init()
      leaveAfterAlignment.value = true
      alignmentVisible.value = true
    } else {
      emit('done')
    }
  } catch (error) {
    handleApiError(error)
  } finally {
    saving.value = false
  }
}

watch(alignmentVisible, (visible) => {
  if (!visible && leaveAfterAlignment.value) emit('done')
})

const onLedgerChoice = async (choice: LedgerChoice) => {
  aligning.value = true
  try {
    payment.value = await (choice === 'ALIGN'
      ? alignPaymentLedger(props.paymentId!)
      : ignorePaymentLedger(props.paymentId!))
    toast.add({
      severity: 'success',
      summary: constants.ledgerAlignment.toastTitle,
      detail: constants.ledgerAlignment.toast[choice],
      life: 3000,
    })
    alignmentVisible.value = false
  } catch (error) {
    handleApiError(error)
  } finally {
    aligning.value = false
  }
}

const openLedger = () =>
  router.push({
    name: 'ledgerEntry',
    params: { id: payment.value!.ledgerEntryId },
    query: { editable: 'false' },
  })

const onRemove = async () => {
  const dialog = manual.value ? constants.dialogs.archive : constants.dialogs.delete
  const done = await confirmDialog.require<boolean>({
    header: dialog.title,
    message: dialog.message,
    icon: 'pi pi-trash',
    acceptLabel: dialog.accept,
    toastSummary: dialog.toast,
    accept: async () => {
      await (manual.value ? archivePayment(props.paymentId!) : deletePayment(props.paymentId!))
      return true
    },
  })
  if (done) emit('done')
}

const onUnconfirm = async () => {
  const dialog = constants.dialogs.unconfirm
  const done = await confirmDialog.require<boolean>({
    header: dialog.title,
    message: dialog.message,
    icon: 'pi pi-undo',
    acceptLabel: dialog.accept,
    toastSummary: dialog.toast,
    accept: async () => {
      await unconfirmPayment(props.paymentId!)
      return true
    },
  })
  if (done) await onConfirmed()
}

const onConfirmed = async () => {
  await load()
  emit('changed')
}

onMounted(() => {
  loadBanks()
  load()
})
</script>
