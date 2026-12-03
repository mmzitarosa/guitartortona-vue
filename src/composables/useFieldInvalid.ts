import { computed } from 'vue'

// Un campo è invalido solo se è modificabile e la sua validazione ha esito negativo
export function useFieldInvalid(props: {
  readonly?: boolean
  validation?: { message?: string; valid: boolean }
}) {
  return computed(() => (!props.readonly && props.validation ? !props.validation.valid : false))
}
