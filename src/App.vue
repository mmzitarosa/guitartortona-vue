<template>
  <!-- SideBar -->
  <AppDrawer v-model="mobileMenu"></AppDrawer>

  <!-- Main area -->
  <div class="flex-1 min-w-0 flex flex-col">
    <!-- Topbar -->
    <AppHeader v-model="mobileMenu"></AppHeader>

    <!-- Sotto md spazio in fondo per i bottoni flottanti: vendita, e carrello (sopra) se ha articoli -->
    <main
      class="p-6 md:pb-6 overflow-auto h-screen"
      :class="canEdit && cartCount > 0 ? 'pb-40' : 'pb-24'"
    >
      <RouterView />
    </main>
    <CartDialog />
    <ConfirmDialog></ConfirmDialog>
    <Toast position="bottom-right" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCart } from '@/composables/useCart'
import { useRoles } from '@/composables/useRoles'
import AppDrawer from './components/layout/AppDrawer.vue'
import AppHeader from './components/layout/AppHeader.vue'
import CartDialog from './components/cart/CartDialog.vue'
import { ConfirmDialog, Toast } from 'primevue'

const mobileMenu = ref(false)
const { count: cartCount } = useCart()
const { canEdit } = useRoles()
</script>
