<template>
  <!-- Nelle tabelle stato, condizione e operazione sono solo un'icona colorata: il testo completo sta nel tooltip -->
  <Tag
    :icon
    :severity="severity as TagProps['severity']"
    :aria-label="label"
    v-tooltip.top="label"
    class="size-7 justify-center"
  />
</template>

<script setup lang="ts">
import { Tag, type TagProps } from 'primevue'

defineProps<{
  label: string
  icon: string
  severity: string
}>()
</script>
