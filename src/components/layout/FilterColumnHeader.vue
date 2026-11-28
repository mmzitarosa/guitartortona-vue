<template>
  <!-- Intestazione di colonna con filtro: l'imbuto è pieno se il filtro è attivo, barrato al passaggio del mouse per rimuoverlo.
       Se `activatable` un clic sull'imbuto vuoto attiva il filtro (filtri on/off senza altro controllo) -->
  <span
    class="p-datatable-column-title flex items-center group"
    :class="{ 'justify-center w-full': centered }"
  >
    <span class="me-2" :class="labelClass">{{ label }}</span>
    <span>
      <span :class="active ? 'group-hover:hidden' : ''">
        <i
          :class="[
            'pi',
            active ? 'pi-filter-fill' : 'pi-filter',
            { 'cursor-pointer': activatable },
          ]"
          @click="activatable && !active && emit('activate')"
        ></i>
      </span>
      <span :class="'hidden ' + (active ? 'group-hover:inline-block cursor-pointer' : '')">
        <i class="pi pi-filter-slash" @click="emit('clear')"></i>
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  active: boolean
  labelClass?: string
  centered?: boolean
  activatable?: boolean
}>()

const emit = defineEmits<{ clear: []; activate: [] }>()
</script>
