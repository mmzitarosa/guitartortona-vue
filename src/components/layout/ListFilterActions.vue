<template>
  <!-- Destra dell'intestazione delle liste: "Rimuovi filtri" (solo se ci sono filtri), poi il filtro Stato -->
  <div class="flex flex-wrap items-center gap-4">
    <Button
      v-if="hasFilters"
      :label="t('filters.clear')"
      icon="pi pi-filter-slash"
      severity="secondary"
      variant="text"
      @click="emit('clear')"
    />
    <slot>
      <SelectField
        v-if="options?.length"
        v-model="view"
        inputId="view"
        :options
        optionValue="value"
        optionLabel="label"
        showClear
        :label="t('filters.state')"
        :optionSeverity="(option: ViewOption) => option.severity"
        class="w-56"
      />
    </slot>
  </div>
</template>

<script setup lang="ts">
import { Button } from 'primevue'
import { useI18n } from 'vue-i18n'
import SelectField from '@/components/layout/fields/SelectField.vue'

export interface ViewOption {
  value: string
  label: string
  severity?: string
}

defineProps<{
  hasFilters: boolean
  options?: ViewOption[]
}>()

const emit = defineEmits<{ clear: [] }>()
const view = defineModel<string | undefined>()
const { t } = useI18n()
</script>
