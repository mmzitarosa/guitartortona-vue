<template>
  <span class="w-full flex justify-center items-center">
    <SelectButton
      v-model="model"
      :inputId
      :options
      :optionValue
      :optionLabel
      :invalid
      :disabled="readonly"
      @update:modelValue="(val) => (model = val === null ? undefined : val)"
    />
  </span>
</template>

<script setup lang="ts" generic="T extends object">
import { useFieldInvalid } from '@/composables/useFieldInvalid'
import { SelectButton } from 'primevue'

interface SelectButtonFieldProps<T extends object> {
  inputId: string
  readonly?: boolean
  options: T[]
  optionValue: Extract<keyof T, string>
  optionLabel: Extract<keyof T, string>
  validation?: { message?: string; valid: boolean }
}

const props = defineProps<SelectButtonFieldProps<T>>()

const model = defineModel<string | undefined>()

const invalid = useFieldInvalid(props)
</script>
