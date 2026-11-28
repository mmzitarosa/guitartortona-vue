<template>
  <LedgerTable
    :filter
    @page="onPage"
    @year="onYear"
    @rowSelect="onRowSelect"
    @filter="onFilter"
    @print="onPrint"
  ></LedgerTable>
</template>

<script setup lang="ts">
import LedgerTable from '@/components/LedgerTable.vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import router from '@/router'
import { formatDate } from '@/utils/dateUtils'
import { print } from '@/services/api/ledgerService'
import { useErrorHandler } from '@/utils/errorHandler'

const route = useRoute()
const { handleApiError } = useErrorHandler()

const filter = computed(() => {
  const {
    page = 0,
    size = 15,
    from,
    to,
    year = new Date().getFullYear() - 1,
    archived,
    status,
  } = route.query
  const pageN = Number(page)
  const sizeN = Number(size)

  return {
    page: pageN,
    size: sizeN,
    first: pageN * sizeN,
    year: Number(year),
    from: from && (from as string).trim() ? (from as string) : undefined,
    to: to && (to as string).trim() ? (to as string) : undefined,
    archived: archived === 'true',
    status: status === 'PENDING' ? 'PENDING' : undefined,
  }
})

const onPage = (page: number, size: number) => {
  router.replace({
    query: {
      ...route.query,
      page: page.toString(),
      size: size.toString(),
    },
  })
}

const onRowSelect = (id?: number): void => {
  if (id !== undefined) {
    router.push({ name: 'ledgerEntry', params: { id: id } })
  }
}

const onYear = (year: number) => {
  router.replace({
    query: {
      ...route.query,
      year: year.toString(),
    },
  })
}

const onFilter = (from?: Date, to?: Date, archived?: boolean, status?: string) => {
  router.replace({
    query: {
      year: route.query.year,
      from: formatDate(from, '-'),
      to: formatDate(to, '-'),
      archived: archived ? 'true' : undefined,
      status: status || undefined,
    },
  })
}

const onPrint = (from: Date, to: Date) => {
  print(formatDate(from, '-')!, formatDate(to, '-')!).catch(handleApiError)
}
</script>
