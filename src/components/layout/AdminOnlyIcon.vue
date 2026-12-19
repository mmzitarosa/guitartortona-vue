<template>
  <!-- Elemento visibile solo all'admin: l'icona sta in un angolo, il motivo nel tooltip -->
  <i
    class="pi pi-eye-slash shrink-0 text-muted-color"
    role="img"
    :aria-label="text"
    v-tooltip.top="text"
  />
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const text = t('common.adminOnly')
</script>
