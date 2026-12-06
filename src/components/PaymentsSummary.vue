<template>
  <Card v-if="summary && canSeeCosts">
    <template #title>{{ constants.summary.title }}</template>
    <template #content>
      <div class="grid grid-cols-2 gap-4">
        <div class="rounded-border bg-red-500/10 p-3">
          <div class="text-sm text-muted-color">{{ constants.summary.overdue }}</div>
          <div class="text-xl font-medium tabular-nums">{{ summary.overdueCount }}</div>
          <div class="text-sm tabular-nums">{{ formatCurrency(summary.overdueAmount) }}</div>
        </div>
        <div class="rounded-border bg-amber-500/10 p-3">
          <div class="text-sm text-muted-color">{{ constants.summary.dueSoon }}</div>
          <div class="text-xl font-medium tabular-nums">{{ summary.dueSoonCount }}</div>
          <div class="text-sm tabular-nums">{{ formatCurrency(summary.dueSoonAmount) }}</div>
        </div>
      </div>
      <p v-if="!summary.next.length" class="mt-4 text-sm text-muted-color">
        {{ constants.summary.empty }}
      </p>
      <ul v-else class="mt-4 grid gap-2">
        <li v-for="p in summary.next" :key="p.id" class="flex items-center gap-2 text-sm">
          <span class="w-24 shrink-0 tabular-nums">{{ formatDate(p.dueDate) }}</span>
          <span class="min-w-0 flex-1 truncate">{{ p.description }}</span>
          <span class="tabular-nums">{{ formatCurrency(p.amount) }}</span>
        </li>
      </ul>
      <div class="mt-4 flex justify-end">
        <RouterLink to="/payments" class="text-sm text-primary">{{
          constants.summary.all
        }}</RouterLink>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Card } from 'primevue'
import { useRoles } from '@/composables/useRoles'
import { getPaymentsSummary } from '@/services/api/paymentService'
import type { PaymentSummary } from '@/types/payment'
import { formatCurrency } from '@/utils/currencyUtils'
import { formatDate } from '@/utils/dateUtils'
import { useErrorHandler } from '@/utils/errorHandler'
import { usePaymentConstants } from '@/utils/i18nConstants'

const constants = usePaymentConstants()
const { canSeeCosts } = useRoles()
const { handleApiError } = useErrorHandler()
const summary = ref<PaymentSummary>()

onMounted(async () => {
  if (!canSeeCosts) return
  try {
    summary.value = await getPaymentsSummary()
  } catch (error) {
    handleApiError(error)
  }
})
</script>
