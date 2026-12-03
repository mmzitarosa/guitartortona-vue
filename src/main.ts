import './assets/main.css'
import 'primeicons/primeicons.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { tooltipIfTruncated } from '@/directives/tooltipIfTruncated'

import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import { ToastService, Tooltip } from 'primevue'
import KeyFilter from 'primevue/keyfilter'

import { customThemePreset, italianLocale } from '@/config/theme.config'
import { i18n } from '@/config/i18n.config'
import { hasRealRole, initAuth, logout, VIEW_AS_ROLES } from '@/services/auth/authService'
import { AUTH_CONFIG } from '@/config/auth'

// Login Keycloak prima di montare l'app (salvo sviluppo locale)
await initAuth()

// Utente autenticato ma senza ruoli per questo ambiente: nessun accesso
if (AUTH_CONFIG.enabled && !VIEW_AS_ROLES.some(hasRealRole)) {
  document.querySelector('#app')!.innerHTML =
    '<div style="font-family:sans-serif;max-width:28rem;margin:4rem auto;text-align:center">' +
    '<h1>Accesso non autorizzato</h1><p>Il tuo utente non è abilitato a questo ambiente.</p>' +
    '<button id="logout">Esci</button></div>'
  document.querySelector('#logout')!.addEventListener('click', () => logout())
  throw new Error('Utente senza ruoli per questo ambiente')
}

const app = createApp(App)

// Configure PrimeVue
app.use(PrimeVue, {
  theme: {
    preset: customThemePreset,
    options: {
      darkModeSelector: 'system',
    },
  },
  locale: italianLocale,
})

// Configure services
app.use(ConfirmationService)
app.use(ToastService)

// Configure router
app.use(router)

// Configure i18n
app.use(i18n)

// Configure directives
app.directive('keyfilter', KeyFilter)
app.directive('tooltip', Tooltip)
app.directive('tooltip-if-truncated', tooltipIfTruncated)

// Mount the app
app.mount('#app')
