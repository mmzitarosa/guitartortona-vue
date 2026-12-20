import { describe, expect, it } from 'vitest'
import { groupAuditLogs } from '@/utils/auditGroups'
import type { AuditLog } from '@/types/audit'

const row = (id: number, over: Partial<AuditLog> = {}): AuditLog => ({
  id,
  date: '2026-12-01T10:00:05',
  username: 'mario',
  entityType: 'Product',
  entityId: 1,
  operation: 'UPDATE',
  field: 'price',
  oldValue: '1',
  newValue: '2',
  ...over,
})

describe('groupAuditLogs', () => {
  it('riunisce i campi dello stesso salvataggio', () => {
    const groups = groupAuditLogs([row(2, { field: 'notes' }), row(1)])
    expect(groups).toHaveLength(1)
    expect(groups[0].changes.map((c) => c.field)).toEqual(['notes', 'price'])
  })

  it('separa utenti, oggetti e minuti diversi', () => {
    const groups = groupAuditLogs([
      row(3, { username: 'anna' }),
      row(2, { entityId: 2 }),
      row(1, { date: '2026-12-01T10:05:00' }),
    ])
    expect(groups).toHaveLength(3)
  })

  it('le creazioni non hanno modifiche di campo', () => {
    const [group] = groupAuditLogs([row(1, { operation: 'CREATE', field: undefined })])
    expect(group.changes).toEqual([])
  })
})
