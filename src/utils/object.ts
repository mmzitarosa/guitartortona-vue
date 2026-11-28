export const getNestedValue = (obj: unknown, path: string): unknown => {
  return path
    .split('.')
    .reduce<unknown>((acc, key) => (acc as Record<string, unknown> | undefined)?.[key], obj)
}
