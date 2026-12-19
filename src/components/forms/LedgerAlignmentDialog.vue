<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="constants.title[kind]"
    class="w-full max-w-xl mx-4"
  >
    <p class="mt-2">{{ constants.message[kind] }}</p>

    <!-- Valori della riga a confronto con quelli della ricevuta -->
    <div v-if="alignment" class="grid grid-cols-[auto_1fr_1fr] gap-x-4 gap-y-2 text-sm mt-4">
      <span class="text-muted-color">{{ constants.columns.field }}</span>
      <span class="text-muted-color">{{ constants.columns.current }}</span>
      <span v-if="alignment.proposed" class="text-muted-color">{{
        constants.columns.proposed
      }}</span>
      <span v-else></span>

      <template v-for="row in rows" :key="row.key">
        <span class="text-muted-color">{{ row.label }}</span>
        <span class="break-words min-w-0">{{ row.current }}</span>
        <span
          v-if="alignment.proposed"
          class="break-words min-w-0"
          :class="{ 'font-semibold': row.changed }"
        >
          {{ row.proposed }}
        </span>
        <span v-else></span>
      </template>

      <p v-if="!alignment.proposed && mode !== 'delete'" class="col-span-full text-muted-color">
        {{ constants.archiveRow }}
      </p>
    </div>

    <template #footer>
      <Button
        type="button"
        severity="secondary"
        text
        :label="mode === 'delete' ? constants.keep : constants.ignore"
        :disabled="loading"
        @click="emit('ignore')"
      />
      <Button type="button" :label="constants.accept[kind]" :loading @click="emit('align')" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Button, Dialog } from 'primevue'
import type { LedgerAlignment, LedgerAlignmentValues } from '@/types/ledgerAlignment'
import { paymentMethodsMap } from '@/types/ledgerEntry'
import { formatCurrency } from '@/utils/currencyUtils'
import { usePaymentConstants, useUsedReceiptConstants } from '@/utils/i18nConstants'

interface LedgerAlignmentDialogProps {
  alignment?: LedgerAlignment
  // update: dopo una modifica o un'archiviazione; delete: prima dell'eliminazione definitiva
  mode?: 'update' | 'delete'
  loading?: boolean
  // documento da cui nasce la riga: decide testi e dati a confronto
  subject?: 'usedReceipt' | 'payment'
}

const props = withDefaults(defineProps<LedgerAlignmentDialogProps>(), {
  mode: 'update',
  loading: false,
  subject: 'usedReceipt',
})

const visible = defineModel<boolean>('visible', { required: true })

const emit = defineEmits<{
  align: []
  ignore: []
}>()

type Kind = 'UPDATE' | 'ARCHIVE' | 'DELETE'
// I pagamenti prevedono solo l'allineamento (UPDATE)
interface AlignmentConstants {
  title: Partial<Record<Kind, string>>
  message: Partial<Record<Kind, string>>
  accept: Partial<Record<Kind, string>>
  archiveRow: string
  keep: string
  ignore: string
  fields: Record<string, string>
  columns: { field: string; current: string; proposed: string }
}
const constants: AlignmentConstants = (
  props.subject === 'payment' ? usePaymentConstants() : useUsedReceiptConstants()
).ledgerAlignment

const kind = computed(() =>
  props.mode === 'delete' ? 'DELETE' : (props.alignment?.action ?? 'UPDATE'),
)

const rows = computed(() => {
  const { current, proposed } = props.alignment ?? {}
  const cell = (key: keyof LedgerAlignmentValues) => ({
    key,
    label: constants.fields[key],
    current: format(key, current?.[key]),
    proposed: format(key, proposed?.[key]),
    changed: current?.[key] !== proposed?.[key],
  })
  return (Object.keys(constants.fields) as (keyof LedgerAlignmentValues)[]).map(cell)
})

const format = (key: string, value?: string | number) => {
  if (value === undefined || value === null || value === '') return '-'
  if (key === 'amount') return formatCurrency(value as number)
  if (key === 'paymentMethod') return paymentMethodsMap[value]?.label ?? String(value)
  return String(value)
}
</script>
