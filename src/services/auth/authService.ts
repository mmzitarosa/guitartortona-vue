import Keycloak from 'keycloak-js'
import { AUTH_CONFIG } from '@/config/auth'
import { isIntegration } from '@/config/api'

const keycloak = new Keycloak({
  url: AUTH_CONFIG.url,
  realm: AUTH_CONFIG.realm,
  clientId: AUTH_CONFIG.clientId,
})

/**
 * Esegue il login (Authorization Code + PKCE) prima di avviare l'app.
 * Se l'utente non e' autenticato viene reindirizzato a Keycloak.
 */
export async function initAuth(): Promise<void> {
  if (!AUTH_CONFIG.enabled) return

  await keycloak.init({
    onLoad: 'login-required',
    pkceMethod: 'S256',
    checkLoginIframe: false,
  })
}

/** Restituisce un access token valido (lo rinnova se sta per scadere). */
export async function getToken(): Promise<string | undefined> {
  if (!AUTH_CONFIG.enabled) return undefined

  try {
    await keycloak.updateToken(AUTH_CONFIG.minValidity)
  } catch {
    // Sessione scaduta o revocata: nuovo login
    await keycloak.login()
  }
  return keycloak.token
}

export function login(): Promise<void> {
  return keycloak.login()
}

export function logout(): Promise<void> {
  return keycloak.logout({ redirectUri: window.location.origin })
}

export function getUsername(): string | undefined {
  return keycloak.tokenParsed?.['preferred_username'] as string | undefined
}

const VIEW_AS_KEY = 'viewAs'

/** Ruoli simulabili da un admin (solo ambiente integration; l'API applica comunque lo stesso vincolo). */
export const VIEW_AS_ROLES = ['app-admin', 'app-user', 'guitarlab-viewer'] as const

/** Vero se l'utente ha davvero il ruolo, ignorando la simulazione. */
export function hasRealRole(role: string): boolean {
  return AUTH_CONFIG.clientRoles ? keycloak.hasResourceRole(role) : keycloak.hasRealmRole(role)
}

/** Ruolo simulato dall'admin ("Visualizza come"), se attivo. */
export function getViewAs(): string | undefined {
  if (!isIntegration || !hasRealRole('app-admin')) return undefined
  const value = sessionStorage.getItem(VIEW_AS_KEY)
  return VIEW_AS_ROLES.includes(value as (typeof VIEW_AS_ROLES)[number])
    ? (value as string)
    : undefined
}

export function setViewAs(role: string | undefined): void {
  if (role && role !== 'app-admin') sessionStorage.setItem(VIEW_AS_KEY, role)
  else sessionStorage.removeItem(VIEW_AS_KEY)
  window.location.reload()
}

export function hasRole(role: string): boolean {
  const viewAs = getViewAs()
  return viewAs ? viewAs === role : hasRealRole(role)
}
