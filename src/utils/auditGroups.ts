import type { AuditGroup, AuditLog } from '@/types/audit'

const minuteOf = (date: string) => date.slice(0, 16)

const sameSave = (group: AuditGroup, row: AuditLog) =>
  group.username === row.username &&
  group.entityType === row.entityType &&
  group.entityId === row.entityId &&
  group.operation === row.operation &&
  minuteOf(group.date) === minuteOf(row.date)

// Le righe arrivano dalla più recente: le consecutive dello stesso salvataggio diventano una voce
export function groupAuditLogs(rows: AuditLog[]): AuditGroup[] {
  const groups: AuditGroup[] = []
  for (const row of rows) {
    const { field, oldValue, newValue, ...base } = row
    const snapshot = field ? {} : { oldValue, newValue }
    let group = groups[groups.length - 1]
    if (!group || !sameSave(group, row)) {
      group = { ...base, ...snapshot, changes: [] }
      groups.push(group)
    }
    if (field) group.changes.push({ field, oldValue, newValue })
  }
  return groups
}
