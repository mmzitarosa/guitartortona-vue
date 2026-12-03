import { useConfirm, useToast } from 'primevue'
import { i18n } from '@/config/i18n.config'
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
  const { t } = i18n.global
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
          label: params.rejectLabel ?? t('common.dialog.close'),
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
              summary: err?.response
                ? t('common.dialog.errorTitle')
                : err?.name || t('common.dialog.errorTitle'),
              detail:
                getApiErrorMessage(err) ||
                err?.response?.data?.message ||
                err?.message ||
                t('common.dialog.errorMessage'),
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
