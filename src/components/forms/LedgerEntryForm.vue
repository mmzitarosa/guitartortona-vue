<template>
  <Card>
    <template #title>
      <div class="flex flex-wrap items-start justify-between gap-2">
        <span>{{ existingItem ? constants.card.titleExisting : constants.card.title }}</span>
        <AdminOnlyIcon v-if="ledgerEntry.archived" class="order-last ml-auto" />
        <Button
          v-if="ledgerEntry.usedReceiptId && canEdit"
          type="button"
          size="small"
          text
          icon="pi pi-file"
          :label="constants.receiptLink.label"
          @click="openReceipt"
        />
        <Button
          v-if="ledgerEntry.paymentId && canEdit"
          type="button"
          size="small"
          text
          icon="pi pi-calendar"
          :label="constants.paymentLink.label"
          @click="openPayment"
        />
      </div>
    </template>
    <template #subtitle>{{ constants.card.subtitle }}</template>
    <template #content>
      <ProgressBar
        :mode="formLoading ? 'indeterminate' : 'determinate'"
        class="mt-2 bg-gre"
        style="height: 1px"
      ></ProgressBar>

      <Message v-if="ledgerEntry.archived" severity="warn" icon="pi pi-trash" class="mt-4">
        {{ constants.archived.message }}
      </Message>

      <Message
        v-else-if="existingItem && ledgerEntry.status === 'PENDING'"
        severity="info"
        icon="pi pi-clock"
        class="mt-4"
      >
        {{ constants.pending.message }}
      </Message>

      <div class="grid gap-4 w-full mt-6">
        <!-- Prima riga: data-->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <InputDateField
            v-model="ledgerEntry.date"
            inputId="date"
            :label="constants.date.label"
            :readonly
            :validation="validation.fields.date"
          />
        </div>

        <!-- Seconda riga: numero fattura e data fattura -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <InputTextField
            v-model="ledgerEntry.invoiceNumber"
            inputId="invoiceNumber"
            :label="constants.invoiceNumber.label"
            :readonly
            :validation="validation.fields.invoiceNumber"
          />

          <InputDateField
            v-model="ledgerEntry.invoiceDate"
            inputId="invoiceDate"
            :label="constants.invoiceDate.label"
            :readonly
            :validation="validation.fields.invoiceDate"
          />
        </div>

        <!-- Terza riga: descrizione e causale -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <TextAreaField
            v-model="ledgerEntry.description"
            inputId="description"
            :rows="3"
            :label="constants.description.label"
            :readonly
            :validation="validation.fields.description"
          />

          <InputTextField
            v-model="ledgerEntry.reason"
            inputId="reason"
            :label="constants.reason.label"
            :readonly
            :validation="validation.fields.reason"
          />
        </div>

        <!-- Quarta riga: tipoPagamento e numero ricevuta -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <SelectButtonField
            v-model="ledgerEntry.paymentType"
            inputId="paymentType"
            :options="paymentTypes"
            optionValue="value"
            optionLabel="label"
            :readonly
            :validation="validation.fields.paymentType"
          />

          <InputTextField
            v-model="ledgerEntry.receiptNumber"
            inputId="receiptNumber"
            :label="constants.receiptNumber.label"
            :readonly
            :validation="validation.fields.receiptNumber"
          />
        </div>

        <!-- Quinta riga: metodoPagamento e banca -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <SelectButtonField
            v-model="ledgerEntry.paymentMethod"
            inputId="paymentMethod"
            :options="paymentMethods"
            optionValue="value"
            optionLabel="label"
            :readonly
            :validation="validation.fields.paymentMethod"
          />

          <SelectField
            v-model="ledgerEntry.bank"
            inputId="bank"
            optionId="id"
            optionLabel="name"
            :options="banks"
            :label="constants.bank.label"
            :readonly
            showClear
            :loading="banksLoading"
            :validation="validation.fields.bank"
          />
        </div>

        <!-- Sesta riga: tipoMovimento e importo -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
          <SelectButtonField
            v-model="ledgerEntry.movementType"
            inputId="movementType"
            :options="movementTypes"
            optionValue="value"
            optionLabel="label"
            :readonly
            :validation="validation.fields.movementType"
          />

          <InputAmountField
            v-model="ledgerEntry.amount"
            inputId="amount"
            :label="constants.amount.label"
            :readonly
            :validation="validation.fields.amount"
          />
        </div>

        <!-- Settima riga: note -->
        <div class="col-span-full">
          <TextAreaField
            v-model="ledgerEntry.notes"
            inputId="notes"
            :label="constants.notes.label"
            :readonly
          >
          </TextAreaField>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex justify-between items-center w-full mt-2">
        <!-- Bottoni di sinistra -->
        <div class="flex gap-2">
          <!-- Bottone Chiudi - Visualizzazione/Modifica senza cambiamenti-->
          <Button
            v-if="backable && existingItem && pristine"
            type="button"
            severity="secondary"
            :label="constants.close.label"
            :icon="constants.close.icon"
            @click="onFormClose"
          />
          <!-- Tasto Annulla - Inserimento/Modifica con cambiamenti -->
          <Button
            v-else-if="backable"
            type="button"
            severity="secondary"
            :label="constants.cancel.label"
            :icon="constants.cancel.icon"
            @click="onFormClose"
          />
          <!-- Tasto Reset - Inserimento/Modifica con cambiamenti  -->
          <Button
            type="button"
            v-if="dirty"
            :icon="constants.reset?.icon"
            severity="secondary"
            variant="text"
            rounded
            :aria-label="$t('common.labels.reset')"
            @click="onFormReset"
          />
        </div>
        <!-- Bottoni di destra: Elimina | Modifica | Conferma -->
        <div class="flex gap-2">
          <!-- Tasto Elimina (archivia) - Visualizzazione e modifica, secondo ruolo -->
          <Button
            v-if="existingItem && permissions.archive"
            type="button"
            rounded
            text
            icon="pi pi-trash"
            severity="secondary"
            @click="onFormArchive"
          />
          <!-- Riga eliminata: solo admin -->
          <template v-if="existingItem && ledgerEntry.archived">
            <Button
              v-if="permissions.hardDelete"
              type="button"
              severity="danger"
              :label="constants.hardDelete.label"
              :icon="constants.hardDelete.icon"
              @click="onFormHardDelete"
            />
            <Button
              v-if="permissions.restore"
              type="button"
              severity="secondary"
              :label="constants.restore.label"
              :icon="constants.restore.icon"
              @click="onFormRestore"
            />
          </template>
          <!-- Tasto Edit - Visualizzazione  -->
          <Button
            v-if="readonly && permissions.edit"
            type="button"
            rounded
            text
            icon="pi pi-pen-to-square"
            severity="secondary"
            @click="onFormEdit"
          />
          <!-- Tasto Conferma - riga da confermare, in visualizzazione -->
          <Button
            v-if="existingItem && readonly && permissions.confirm"
            type="button"
            :label="constants.confirm.label"
            :icon="constants.confirm.icon"
            @click="onFormComplete"
          />
          <!-- Tasto Aggiungi - Inserimento  -->
          <Button
            v-if="!existingItem"
            type="button"
            :label="constants.save.label"
            :icon="constants.save.icon"
            @click="onFormSubmit"
          />
          <!-- Tasto Aggiorna - Modifica con cambiamenti   -->
          <Button
            v-else-if="dirty"
            type="button"
            :label="constants.update.label"
            :icon="constants.update.icon"
            @click="onFormSubmit"
          />
        </div>
      </div>
    </template>
  </Card>
  <ChangesDialog :changes="changes"></ChangesDialog>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useRoles } from '@/composables/useRoles'
import AdminOnlyIcon from '@/components/layout/AdminOnlyIcon.vue'
import { computed, onMounted } from 'vue'
import Card from 'primevue/card'
import { Button, Message, ProgressBar } from 'primevue'
import type { Bank } from '@/types/bank'
import type { LedgerEntry } from '@/types/ledgerEntry'
import {
  movementTypes,
  movementTypesMap,
  paymentMethods,
  paymentMethodsMap,
  paymentTypes,
  paymentTypesMap,
} from '@/types/ledgerEntry'
import ChangesDialog from '@/components/layout/ChangesDialog.vue'
import InputDateField from '@/components/layout/fields/InputDateField.vue'
import InputTextField from '@/components/layout/fields/InputTextField.vue'
import TextAreaField from '@/components/layout/fields/TextAreaField.vue'
import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import SelectButtonField from '@/components/layout/fields/SelectButtonField.vue'
import SelectField from '@/components/layout/fields/SelectField.vue'
import { useBanks } from '@/composables/useBanks'
import { useForm } from '@/composables/useForm'
import {
  archiveLedgerEntryById,
  deleteLedgerEntryById,
  getLedgerEntryById,
  postLedgerEntry,
  putLedgerEntryById,
  restoreLedgerEntryById,
  confirmLedgerEntryById,
} from '@/services/api/ledgerService'
import { useLedgerEntryConstants } from '@/utils/i18nConstants'
import { formatDate } from '@/utils/dateUtils'

const { ledgerPermissions, canEdit } = useRoles()
const router = useRouter()

const openReceipt = () =>
  router.push({
    name: 'usedReceipt',
    params: { id: ledgerEntry.value.usedReceiptId },
    query: { editable: 'false' },
  })

const openPayment = () =>
  router.push({ name: 'payment', params: { id: ledgerEntry.value.paymentId } })

const emit = defineEmits<{
  submit: [ledgerEntry: LedgerEntry]
  close: []
  edit: []
  delete: []
  restore: []
  complete: []
}>()

const constants = useLedgerEntryConstants()

interface LedgerEntryFormProps {
  id?: string | number | null | undefined
  editable?: boolean
  backable?: boolean
}

const props = withDefaults(defineProps<LedgerEntryFormProps>(), {
  editable: false,
  backable: true,
})

const { banks, loading: banksLoading, loadBanks } = useBanks()

const {
  item: ledgerEntry,
  loading: formLoading,
  changes,
  dirty,
  pristine,
  loadItem: loadLedgerEntry,
  validation,
  existingItem,
  handleSubmit,
  handleReset,
  handleClose,
  handleArchive,
  handleRestore,
  handleComplete,
  handleHardDelete,
} = useForm<LedgerEntry>({
  getById: getLedgerEntryById,
  create: postLedgerEntry,
  update: putLedgerEntryById,
  archive: archiveLedgerEntryById,
  restore: restoreLedgerEntryById,
  complete: confirmLedgerEntryById,
  hardDelete: deleteLedgerEntryById,
  mapResponse: (entry: LedgerEntry) => entry,

  fieldMappings: [
    {
      key: 'date',
      label: constants.date.label,
      labeler: (date: Date | undefined) => formatDate(date),
      validator: (date: Date | undefined) => {
        if (!date) return { message: constants.date.messages.required }
      },
    },
    {
      key: 'invoiceNumber',
      label: constants.invoiceNumber.label,
      validator: (invoiceNumber: string | undefined) => {
        if (invoiceNumber && invoiceNumber.length > 50)
          return { message: constants.invoiceNumber.messages.tooLong }
      },
    },
    {
      key: 'invoiceDate',
      label: constants.invoiceDate.label,
      labeler: (invoiceDate: Date | undefined) => formatDate(invoiceDate),
    },
    {
      key: 'description',
      label: constants.description.label,
      validator: (description: string | undefined) => {
        if (!description) return { message: constants.description.messages.required }
        else if (description.length > 255)
          return { message: constants.description.messages.tooLong }
      },
    },
    {
      key: 'reason',
      label: constants.reason.label,
      validator: (reason: string | undefined) => {
        if (reason && reason.length > 100) return { message: constants.reason.messages.tooLong }
      },
    },
    {
      key: 'paymentType',
      label: constants.paymentType.label,
      labeler: (paymentType: string | undefined) =>
        !!paymentType ? paymentTypesMap[paymentType].label : undefined,
    },
    {
      key: 'receiptNumber',
      label: constants.receiptNumber.label,
      validator: (receiptNumber: string | undefined) => {
        if (receiptNumber && receiptNumber.length > 5)
          return { message: constants.receiptNumber.messages.tooLong }
      },
    },
    {
      key: 'bank',
      label: constants.bank.label,
      labeler: (bank: Bank | undefined) => bank?.name,
      validator: (bank: Bank | undefined) => {
        if (!bank && ledgerEntry.value.paymentMethod === 'BANK')
          return { message: constants.bank.messages.required }
      },
    },
    {
      key: 'paymentMethod',
      label: constants.paymentMethod.label,
      labeler: (paymentMethod: string | undefined) =>
        !!paymentMethod ? paymentMethodsMap[paymentMethod].label : undefined,
      validator: (paymentMethod: string | undefined) => {
        if (ledgerEntry.value.bank && paymentMethod !== 'BANK') return {}
        else if (!paymentMethod && (ledgerEntry.value.amount || ledgerEntry.value.movementType))
          return {}
      },
    },
    {
      key: 'movementType',
      label: constants.movementType.label,
      labeler: (movementType: string | undefined) =>
        !!movementType ? movementTypesMap[movementType].label : undefined,
      validator: (movementType: string | undefined) => {
        if (!movementType && (ledgerEntry.value.amount || ledgerEntry.value.paymentMethod))
          return {}
      },
    },
    {
      key: 'amount',
      label: constants.amount.label,
      labeler: (amount: number | undefined) =>
        amount?.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' }),
      validator: (amount: number | undefined) => {
        if (amount && amount <= 0) return { message: constants.amount.messages.invalid }
        else if (!amount && (ledgerEntry.value.movementType || ledgerEntry.value.paymentMethod))
          return { message: constants.amount.messages.required }
      },
    },
    {
      key: 'notes',
      label: constants.notes.label,
    },
  ],
})

const permissions = computed(() => ledgerPermissions(ledgerEntry.value))

// Una riga nuova è sempre modificabile; una esistente solo se i permessi lo consentono
const readonly = computed(() => !props.editable || (existingItem.value && !permissions.value.edit))

onMounted(async () => {
  formLoading.value = true
  await loadBanks()
  if (props.id) await loadLedgerEntry(props.id as number)
  formLoading.value = false
})

const onFormSubmit = async () => {
  const result = await handleSubmit()
  if (result && result !== true) emit('submit', result)
}

const onFormReset = async () => {
  await handleReset()
}

const onFormEdit = () => {
  emit('edit')
}

const onFormArchive = async () => {
  if (await handleArchive()) emit('delete')
}

const onFormRestore = async () => {
  if (await handleRestore()) emit('restore')
}

const onFormComplete = async () => {
  if (await handleComplete()) emit('complete')
}

const onFormHardDelete = async () => {
  if (await handleHardDelete()) emit('delete')
}

const onFormClose = async () => {
  if (await handleClose()) emit('close')
}
</script>
