<template>
  <!-- SideBar -->
  <AppDrawer v-model="mobileMenu"></AppDrawer>

  <!-- Main area -->
  <div class="flex-1 min-w-0 flex flex-col">
    <!-- Topbar -->
    <AppHeader v-model="mobileMenu"></AppHeader>

    <main class="p-6 overflow-auto h-screen">
      <RouterView />
    </main>
    <CartDialog />
    <ConfirmDialog></ConfirmDialog>
    <Toast position="bottom-right" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AppDrawer from './components/layout/AppDrawer.vue'
import AppHeader from './components/layout/AppHeader.vue'
import CartDialog from './components/cart/CartDialog.vue'
import { ConfirmDialog, Toast } from 'primevue'

const mobileMenu = ref(false)
</script>
