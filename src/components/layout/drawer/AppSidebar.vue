<template>
  <!-- Logo Sidebar -->
  <div class="pt-4 px-2">
    <div class="pb-4 px-2 flex w-full justify-center border-b border-primary-600">
      <GuitarLogo
        class="w-48 h-auto object-contain fill-white cursor-pointer"
        @click="router.push({ name: 'home' })"
      />
    </div>
  </div>

  <!-- Inizio Menu Sidebar -->
  <nav class="px-2 flex-1 overflow-auto">
    <!-- Prima parte -- Fatture in entrata -->
    <SidebarMenu
      v-for="item in visibleItems"
      :key="item.label"
      :label="item.label"
      :items="item.items"
    ></SidebarMenu>
  </nav>

  <!-- Footer Sidebar -->
  <div class="pb-2 px-2">
    <div
      v-if="canViewAs"
      class="pt-2 flex w-full flex-col gap-1 border-t border-primary-600 text-sm"
    >
      <label for="view-as">{{ layoutConstants.viewAs }}</label>
      <Select
        input-id="view-as"
        :model-value="viewAs"
        :options="viewAsOptions"
        option-label="label"
        option-value="value"
        fluid
        @update:model-value="setViewAs"
      />
    </div>
    <div class="pt-2 flex w-full border-t border-primary-600">
      <div class="flex w-full items-center justify-between text-sm">
        <div class="flex items-center gap-1">
          <!-- TODO: Link alle impostazioni -->
          <Button icon="pi pi-cog" rounded @click="router.push({ name: 'settings' })" disabled />
          <p>
            {{ layoutConstants.userPrefix }}<strong class="text-white">{{ username }}</strong>
          </p>
        </div>
        <Button v-if="AUTH_CONFIG.enabled" icon="pi pi-sign-out" rounded @click="logout" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Menu } from '@/types/menu'
import GuitarLogo from '@/components/GuitarLogo.vue'
import { Button, Select } from 'primevue'
import router from '@/router'
import { useLayoutConstants } from '@/utils/i18nConstants'
import { AUTH_CONFIG } from '@/config/auth'
import {
  getUsername,
  getViewAs,
  hasRealRole,
  logout,
  setViewAs,
  VIEW_AS_ROLES,
} from '@/services/auth/authService'
import { isIntegration } from '@/config/api'
import SidebarMenu from './SidebarMenu.vue'
import { computed } from 'vue'
import { useRoles } from '@/composables/useRoles'

const ADMIN_ROUTES = ['/audit', '/customers']

const layoutConstants = useLayoutConstants()
const username = getUsername() ?? '-'

// "Visualizza come": solo ambiente integration e solo per chi è davvero admin
const canViewAs = isIntegration && AUTH_CONFIG.enabled && hasRealRole('app-admin')
const viewAs = getViewAs() ?? 'app-admin'
const viewAsOptions = VIEW_AS_ROLES.map((role) => ({
  value: role,
  label: layoutConstants.viewAsRoles[role],
}))

const props = defineProps<{ items: Menu[] }>()

// Senza permessi sui costi restano solo le voci dell'inventario
const { canSeeCosts, isAdmin } = useRoles()
const visibleItems = computed(() =>
  (canSeeCosts
    ? props.items
    : props.items
        .map((menu) => ({
          ...menu,
          items: menu.items.filter((i) => i.route?.startsWith('/products')),
        }))
        .filter((menu) => menu.items.length)
  )
    // Registro di audit e anagrafica clienti sono solo per l'admin
    .map((menu) => ({
      ...menu,
      items: menu.items.filter((i) => isAdmin || !ADMIN_ROUTES.includes(i.route ?? '')),
    }))
    .filter((menu) => menu.items.length),
)
</script>
