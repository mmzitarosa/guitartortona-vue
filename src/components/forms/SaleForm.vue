<template>
  <div class="pt-3">
    <div>
      <div>
        <!-- Campi: data e scontrino, poi quantità, prezzo e IVA, poi note -->
        <div class="flex-1 min-w-[18rem] grid gap-4">
          <div class="grid grid-cols-2 gap-4">
            <InputDateField
              v-model="model.date"
              inputId="date"
              :label="constants.date.label"
              :readonly
            />
            <InputTextField
              v-model="model.receiptNumber"
              inputId="receiptNumber"
              :label="constants.receiptNumber.label"
              :readonly
            />
          </div>

          <!-- Da telefono quantità e IVA stanno affiancate e il prezzo occupa tutta la riga -->
          <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <InputNumberField
              v-model="model.quantity"
              inputId="quantity"
              :label="constants.quantity.label"
              :readonly
              showButtons
              buttonLayout="horizontal"
              :min="1"
              :max="max"
            />
            <InputAmountField
              v-model="model.salePrice"
              inputId="price"
              :label="constants.price.label"
              :readonly
              class="col-span-2 order-last sm:order-none sm:col-span-1"
            />
            <VatRateField
              input-id="vat"
              :label="constants.vat.label"
              v-model="model.vat"
              :readonly
            />
          </div>

          <div class="[&_textarea]:min-h-[2.625rem]">
            <TextAreaField
              v-model="model.notes"
              inputId="notes"
              :rows="1"
              :label="constants.notes.label"
              :readonly
            />
          </div>

          <div class="flex justify-between items-center w-full mt-2">
            <div class="flex gap-2">
              <Button
                v-if="dirty"
                type="button"
                :icon="constants.reset?.icon"
                severity="secondary"
                variant="text"
                rounded
                :aria-label="constants.reset?.label"
                v-tooltip.top="constants.reset?.label"
                @click="emit('reset')"
              />
            </div>
            <div class="flex items-center gap-2">
              <Button
                v-if="existingItem && canDelete"
                type="button"
                rounded
                text
                icon="pi pi-trash"
                severity="secondary"
                :aria-label="t('buttons.delete.label')"
                v-tooltip.top="t('buttons.delete.label')"
                @click="emit('delete')"
              />
              <Button
                v-if="!existingItem && available"
                type="button"
                rounded
                text
                severity="secondary"
                icon="pi pi-cart-plus"
                :aria-label="t('cart.add')"
                v-tooltip.top="t('cart.add')"
                @click="emit('cart')"
              />
              <Button
                v-if="!existingItem && available"
                type="button"
                :label="constants.save.label"
                :icon="constants.save.icon"
                @click="emit('submit')"
              />
              <Button
                v-else-if="dirty"
                type="button"
                :label="constants.update.label"
                :icon="constants.update.icon"
                @click="emit('submit')"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ChangesDialog :changes="changes ?? []" group="saleDifferences"></ChangesDialog>
</template>

<script setup lang="ts">
import { Button } from 'primevue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TextAreaField from '@/components/layout/fields/TextAreaField.vue'
import InputAmountField from '@/components/layout/fields/InputAmountField.vue'
import VatRateField from '@/components/layout/fields/VatRateField.vue'
import InputNumberField from '@/components/layout/fields/InputNumberField.vue'
import ChangesDialog from '@/components/layout/ChangesDialog.vue'

import type { FieldChange } from '@/composables/useOriginalData'
import type { Sale } from '@/types/sale'
import InputDateField from '../layout/fields/InputDateField.vue'
import { useProductSaleConstants } from '@/utils/i18nConstants'
import InputTextField from '../layout/fields/InputTextField.vue'

const { t } = useI18n()
const constants = useProductSaleConstants()

interface ValidationResult {
  fields: Record<string, { message?: string; validate: boolean; _valid: boolean; valid: boolean }>
  validate: boolean
  _valid: boolean
  valid: boolean
}

interface SaleFormProps {
  editable?: boolean
  loading?: boolean
  validation?: ValidationResult
  changes?: FieldChange[]
  dirty?: boolean
  pristine?: boolean
  existingItem?: boolean
  max?: number
  canDelete?: boolean
}

const props = withDefaults(defineProps<SaleFormProps>(), {
  editable: false,
  loading: false,
})

const emit = defineEmits<{
  submit: []
  close: []
  edit: []
  delete: []
  reset: []
  cart: []
}>()

const model = defineModel<Sale>({ required: true })

const available = computed(() => !!props.max && props.max >= 1)
// Senza giacenza il box di vendita è disabilitato
const readonly = computed(() => !props.editable || !available.value)
</script>
