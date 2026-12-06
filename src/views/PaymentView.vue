<template>
  <Card>
    <template #title>{{ title }}</template>
    <template #content>
      <PaymentForm
        v-model:title="title"
        :paymentId
        :invoiceId
        @done="router.back()"
        @close="router.back()"
      />
    </template>
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Card } from 'primevue'
import PaymentForm from '@/components/forms/payment/PaymentForm.vue'

const route = useRoute()
const router = useRouter()

const paymentId = route.params.id ? Number(route.params.id) : undefined
const invoiceId = route.query.invoiceId ? Number(route.query.invoiceId) : undefined
const title = ref('')
</script>
