<template>
  <InputValidationField :inputId :label :invalid :error="validation?.message">
    <InputNumber
      v-model="model"
      :inputId="inputId"
      :minFractionDigits="0"
      :maxFractionDigits="0"
      :min
      :max
      :readonly
      :invalid
      class="p-inputwrapper-filled"
      fluid
      buttonLayout="horizontal"
      :showButtons
      @input="(event) => (model = event.value as number | undefined)"
      @update:modelValue="(val) => (model = val === null ? undefined : val)"
    />
  </InputValidationField>
</template>

<script setup lang="ts">
import { useFieldInvalid } from '@/composables/useFieldInvalid'
import { InputNumber } from 'primevue'
import InputValidationField from '@/components/layout/fields/InputValidationField.vue'

interface InputAmountFieldProps {
  inputId: string
  label: string
  readonly?: boolean
  showButtons?: boolean
  validation?: { message?: string; valid: boolean }
  min?: number
  max?: number
  buttonLayout?: 'stacked' | 'horizontal' | 'vertical'
}

const props = withDefaults(defineProps<InputAmountFieldProps>(), {
  min: 0,
})

const model = defineModel<number | undefined>()

const invalid = useFieldInvalid(props)
</script>
