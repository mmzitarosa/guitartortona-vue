/**
 * Form validation types
 */
export interface FieldError {
  message: string
}

export interface ResolverResult {
  errors: Record<string, FieldError[]>
}

/**
 * Form field mapping types
 */
export interface FieldMapping {
  key: string
  label: string
  // `any` voluto: ogni campo ha un valore di tipo diverso e le callback lo dichiarano esplicitamente
  /* eslint-disable @typescript-eslint/no-explicit-any */
  getter?: (v: any) => unknown
  labeler?: (v: any) => unknown
  validator?: (v: any) => { message?: string } | undefined
  /* eslint-enable @typescript-eslint/no-explicit-any */
  defaultValue?: boolean
}

/**
 * Form options interface
 */
export type FormOptions<T, R = T> = ValidationFormOptions & {
  initialValue?: T
  getById?: (id: number) => Promise<T>
  create?: (item: T) => Promise<R>
  update?: (id: number, item: T) => Promise<R>
  complete?: (id: number) => Promise<R>
  remove?: (id: number) => Promise<void>
  archive?: (id: number) => Promise<void>
  restore?: (id: number) => Promise<R>
  hardDelete?: (id: number) => Promise<void>
  group?: string
} & (R extends T ? { mapResponse?: (response: R) => T } : { mapResponse: undefined })

/**
 * Submit Form options interface
 */
export interface SubmitFormOptions<T, R> {
  fieldMappings: FieldMapping[]
  onSubmit: (item: T) => R
}

/**
 * Generic Form options interface
 */
export interface ValidationFormOptions {
  fieldMappings: FieldMapping[]
}
