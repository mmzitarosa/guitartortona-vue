import { useConfirm, useToast } from 'primevue'
import { type ApiErrorLike, getApiErrorMessage } from '@/utils/errorHandler'

export interface ConfirmDialogParams<T> {
  header: string
  message: string
  group?: string
  icon: string
  acceptLabel: string
  rejectLabel?: string
  acceptSeverity?: 'primary' | 'contrast'
  rejectSeverity?: 'primary' | 'contrast'
  toastSummary?: string
  toastDetail?: string
  accept: () => T | Promise<T>
}

export const useConfirmDialog = () => {
  const toast = useToast()
  const confirm = useConfirm()

  const require = <T>(params: ConfirmDialogParams<T | undefined>): Promise<T | undefined> => {
    return new Promise<T | undefined>((resolve, error) => {
      confirm.require({
        header: params.header,
        message: params.message,
        group: params.group,
        icon: params.icon,
        acceptProps: { label: params.acceptLabel, severity: params.acceptSeverity, text: true },
        rejectProps: {
          label: params.rejectLabel ?? 'Chiudi',
          severity: params.rejectSeverity ?? 'secondary',
          text: true,
        },
        accept: async () => {
          try {
            const result = await params.accept()
            if (params.toastSummary)
              toast.add({
                severity: 'success',
                summary: params.toastSummary,
                detail: params.toastDetail,
                life: 3000,
              })
            resolve(result)
          } catch (caught) {
            const err = caught as ApiErrorLike
            toast.add({
              severity: 'error',
              summary: err?.response ? 'Errore' : err?.name || 'Errore',
              detail:
                getApiErrorMessage(err) ||
                err?.response?.data?.message ||
                err?.message ||
                'Si è verificato un errore',
              life: 6000,
            })
            error(caught)
          }
        },
        reject: () => {
          resolve(undefined)
        },
      })
    })
  }

  return { require }
}
