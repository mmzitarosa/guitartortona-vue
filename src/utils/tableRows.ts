/** Righe di tabella con angoli arrotondati; lo spazio bianco tra le righe (0.375rem) è tolto dal padding delle celle, così l'altezza complessiva resta quella originale */
export const roundedRowClass =
  '[&>td:first-child]:rounded-l-md [&>td:last-child]:rounded-r-md hover:!bg-transparent'

export const hoverTint = 'hover:[&>td]:!bg-[var(--p-datatable-row-hover-background)]'

export const spacedRowsPt = {
  table: {
    class: 'border-separate [&_td]:!border-b-0 [&_td]:!py-[0.5625rem]',
    style: 'border-spacing: 0 0.375rem',
  },
}

/** Classe di riga per le liste semplici: angoli arrotondati e hover sulle celle */
export const spacedRowClass = `${roundedRowClass} ${hoverTint}`
