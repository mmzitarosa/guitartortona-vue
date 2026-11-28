import type { Directive } from 'vue'

// Campo interno con cui il tooltip di PrimeVue si disattiva (letto ad ogni apertura)
type TooltipTarget = HTMLElement & { $_ptooltipDisabled?: boolean }

const isTruncated = (el: HTMLElement): boolean =>
  el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight

const disableTooltipUnlessTruncated = (event: Event): void => {
  const el = event.currentTarget as TooltipTarget
  el.$_ptooltipDisabled = !isTruncated(el)
}

/**
 * Da usare insieme a `v-tooltip` su un testo troncato: il tooltip compare solo
 * se il testo è davvero tagliato. Il listener in capture parte prima di quello di PrimeVue.
 */
export const tooltipIfTruncated: Directive<HTMLElement> = {
  mounted: (el) => el.addEventListener('mouseenter', disableTooltipUnlessTruncated, true),
  unmounted: (el) => el.removeEventListener('mouseenter', disableTooltipUnlessTruncated, true),
}
