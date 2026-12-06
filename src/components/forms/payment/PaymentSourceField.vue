<template>
  <SelectButtonField
    v-model="method"
    :inputId="`${inputId}Method`"
    :options="paymentMethods"
    optionValue="value"
    optionLabel="label"
    :readonly
    :validation="validation?.method"
  />
  <SelectField
    v-model="bank"
    :inputId="`${inputId}Bank`"
    optionId="id"
    optionLabel="name"
    :options="banks"
    :label="constants.form.bank"
    :readonly
    showClear
    :loading
    :validation="validation?.bank"
  />
</template>

<script setup lang="ts">
import SelectButtonField from '@/components/layout/fields/SelectButtonField.vue'
import SelectField from '@/components/layout/fields/SelectField.vue'
import type { Bank } from '@/types/bank'
import { paymentMethods } from '@/types/ledgerEntry'
import type { Payment } from '@/types/payment'
import { usePaymentConstants } from '@/utils/i18nConstants'

type Validation = { message?: string; valid: boolean }

/** Metodo (Cassa/Banca) e banca affiancati su un'unica riga, come nel brogliaccio: sono due celle della griglia del chiamante */
defineProps<{
  inputId: string
  banks: Bank[]
  loading?: boolean
  readonly?: boolean
  validation?: { method?: Validation; bank?: Validation }
}>()

const method = defineModel<Payment['paymentMethod']>('method')
const bank = defineModel<Bank | undefined>('bank')

const constants = usePaymentConstants()
</script>
