<template>
  <!-- Intestazione delle liste. Da md: filtri di ricerca a sinistra (a capo se non ci stanno), in alto a destra
       "Rimuovi filtri" (solo con filtri attivi) e il filtro Stato. Sotto md tutto è impilato a tutta larghezza:
       il bottone, solo icona, sta in alto a destra e i filtri cedono lo spazio solo quando compare -->
  <div
    class="relative flex flex-col gap-4 md:flex-row md:items-start"
    :class="{ 'max-md:pr-[3.625rem]': hasFilters }"
  >
    <div class="flex min-w-0 flex-col gap-4 empty:hidden md:flex-1 md:flex-row md:flex-wrap">
      <slot />
    </div>
    <div class="contents md:ml-auto md:flex md:items-center md:gap-4">
      <span
        v-if="hasFilters"
        class="flex h-[2.625rem] items-center max-md:absolute max-md:right-0 max-md:top-0"
      >
        <Button
          severity="secondary"
          variant="text"
          :aria-label="t('filters.clear')"
          @click="emit('clear')"
        >
          <i class="pi pi-filter-slash" />
          <span class="max-md:hidden">{{ t('filters.clear') }}</span>
        </Button>
      </span>
      <slot name="state">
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
          :optionIcon="(option: ViewOption) => option.icon"
          class="w-full md:w-56"
        />
      </slot>
    </div>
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
  icon?: string
}

defineProps<{
  hasFilters: boolean
  options?: ViewOption[]
}>()

const emit = defineEmits<{ clear: [] }>()
const view = defineModel<string | undefined>()
const { t } = useI18n()
</script>
