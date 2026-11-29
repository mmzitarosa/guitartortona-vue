<template>
  <!-- Sidebar Desktop -->
  <aside class="w-58 bg-primary text-white hidden lg:flex flex-col">
    <AppSidebar :items="sidebarItems"></AppSidebar>
  </aside>

  <!-- TODO: Qui si potrebbe usare il Drawer -->
  <!-- Sidebar Mobile -->
  <aside
    ref="target"
    class="fixed w-58 h-full bg-primary z-50 text-white lg:hidden flex flex-col"
    v-if="model"
    @click="closeMenu"
  >
    <AppSidebar :items="sidebarItems"></AppSidebar>
  </aside>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useSidebarItems } from '@/utils/i18nConstants'
import AppSidebar from '@/components/layout/drawer/AppSidebar.vue'

const model = defineModel<boolean>()
const target = useTemplateRef<HTMLElement>('target')
const sidebarItems = useSidebarItems()

// Per chiudere la Sidebar Mobile al click di fuori
onClickOutside(target, () => closeMenu())

const closeMenu = (): void => {
  model.value = false
}
</script>
