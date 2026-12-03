import { API_CONFIG } from '@/config/api'

export const AUTH_CONFIG = {
  // In sviluppo locale l'API ha l'autenticazione disattivata (profilo "local"): il login e' saltato.
  // Per provare il login in locale: VITE_AUTH_ENABLED=true
  enabled:
    (import.meta.env.VITE_AUTH_ENABLED ?? String(API_CONFIG.environment !== 'development')) ===
    'true',
  url: import.meta.env.VITE_KEYCLOAK_URL || 'https://keycloak.guitar.lab',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'guitarlab',
  // Un client Keycloak per ambiente (guitartortona-web-production|staging|integration): i ruoli sono i suoi client role
  clientId:
    import.meta.env.VITE_KEYCLOAK_CLIENT_ID || `guitartortona-web-${API_CONFIG.environment}`,
  // Secondi di validita' residua sotto i quali il token viene rinnovato prima di una chiamata
  minValidity: 30,
}
