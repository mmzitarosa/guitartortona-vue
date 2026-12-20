export interface AuditLog {
  id: number
  date: string
  username?: string
  entityType: string
  entityId: number
  entityName?: string
  operation: 'CREATE' | 'UPDATE' | 'DELETE' | 'ALIGN' | 'IGNORE'
  field?: string
  oldValue?: string
  newValue?: string
}

export interface AuditQuery {
  username?: string
  entityType?: string
  entityId?: number
  operation?: string
  from?: string
  to?: string
  page: number
  size: number
}

// Righe dello stesso salvataggio (stesso utente, oggetto, operazione e minuto) riunite in una voce
// Per creazioni ed eliminazioni oldValue/newValue sono l'istantanea JSON dell'oggetto
export interface AuditGroup extends Omit<AuditLog, 'field'> {
  changes: { field: string; oldValue?: string; newValue?: string }[]
}
