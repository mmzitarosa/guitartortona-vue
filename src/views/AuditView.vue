<template>
  <Card class="min-w-0">
    <template #title>{{ t('audit.title') }}</template>
    <template #content>
      <ListFilterBar :hasFilters class="mb-4" @clear="onReset">
        <InputTextField
          v-model="form.username"
          inputId="audit-user"
          :label="t('audit.filters.user')"
          class="w-full md:w-48"
        />
        <SelectField
          v-model="form.entityType"
          inputId="audit-entity"
          :options="entityOptions"
          optionValue="value"
          optionLabel="label"
          showClear
          :label="t('audit.filters.entity')"
          class="w-full md:w-56"
        />
        <InputDateField
          v-model="form.from"
          inputId="audit-from"
          :label="t('audit.filters.from')"
          clearable
          class="w-full md:w-56"
        />
        <InputDateField
          v-model="form.to"
          inputId="audit-to"
          :label="t('audit.filters.to')"
          clearable
          class="w-full md:w-56"
        />
        <template #state>
          <SelectField
            v-model="form.operation"
            inputId="audit-operation"
            :options="operationOptions"
            optionValue="value"
            optionLabel="label"
            showClear
            :label="t('audit.filters.operation')"
            :optionSeverity="(option) => severity(option.value)"
            :optionIcon="(option) => t(`audit.operationIcons.${option.value}`)"
            class="w-full md:w-56"
          />
        </template>
      </ListFilterBar>

      <DataTable
        :pt="spacedRowsPt"
        :rowClass="() => spacedRowClass"
        :value="rows"
        lazy
        paginator
        :rows="size"
        :first="page * size"
        :totalRecords="total"
        :rowsPerPageOptions="[15, 30, 50]"
        :loading
        rowHover
        tableStyle="table-layout: fixed"
        class="table-dense"
        dataKey="id"
        selectionMode="single"
        @page="onPage"
        @rowSelect="(e: { data: AuditLog }) => (selected = e.data)"
      >
        <template #empty>{{ t('audit.empty') }}</template>
        <!-- Data, campo e valore nuovo sono i dati che interessano: hanno più spazio e peso.
             Utente e operazione sono contesto e stanno in colonne più compatte -->
        <Column class="w-[31%] md:w-[13%]">
          <template #header>
            <FilterColumnHeader
              :label="t('audit.columns.date')"
              :active="!!(form.from || form.to)"
              @clear="((form.from = undefined), (form.to = undefined))"
            />
          </template>
          <template #body="{ data }">
            <p class="truncate">{{ formatDate(new Date(data.date)) }}</p>
            <p class="truncate text-xs text-muted-color">{{ formatTime(data.date) }}</p>
          </template>
        </Column>
        <Column class="w-[55%] md:w-[17%]">
          <template #header>
            <FilterColumnHeader
              :label="`${t('audit.columns.entity')} / ${t('audit.columns.user').toLowerCase()}`"
              :active="!!(form.entityType || form.username)"
              @clear="((form.entityType = undefined), (form.username = undefined))"
            />
          </template>
          <template #body="{ data }">
            <RouterLink
              v-if="entityRoute(data)"
              :to="entityRoute(data)!"
              class="block truncate text-primary hover:underline"
              @click.stop
            >
              {{ entityLabel(data.entityType) }} #{{ data.entityId }}
            </RouterLink>
            <p v-else class="truncate">{{ entityLabel(data.entityType) }} #{{ data.entityId }}</p>
            <p class="truncate text-xs text-muted-color">{{ data.username }}</p>
            <!-- Sotto md campo e valori non hanno colonna propria: stanno sotto utente, nell'ordine della tabella larga -->
            <p v-if="data.field" class="truncate text-xs text-muted-color md:hidden">
              {{ fieldLabel(data.field) }}: {{ data.oldValue }} → {{ data.newValue }}
            </p>
          </template>
        </Column>
        <Column
          class="w-[17%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="t('audit.columns.field')"
        >
          <template #body="{ data }">
            <span class="line-clamp-2 break-words font-medium">
              {{ data.field ? fieldLabel(data.field) : '' }}
            </span>
          </template>
        </Column>
        <Column
          class="w-[19%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="t('audit.columns.oldValue')"
        >
          <template #body="{ data }">
            <span class="line-clamp-2 break-words text-muted-color">
              {{ data.field ? data.oldValue : '' }}
            </span>
          </template>
        </Column>
        <Column
          class="w-[22%] xl:w-[20%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="t('audit.columns.newValue')"
        >
          <template #body="{ data }">
            <span class="line-clamp-2 break-words font-medium">
              {{ data.field ? data.newValue : '' }}
            </span>
          </template>
        </Column>
        <Column class="w-[14%] md:w-[12%] xl:w-[14%]" bodyStyle="text-align:center">
          <template #header>
            <FilterColumnHeader
              :label="t('audit.columns.operation')"
              :active="!!form.operation"
              labelClass="hidden xl:inline"
              centered
              @clear="form.operation = undefined"
            />
          </template>
          <template #body="{ data }">
            <IconTag
              :label="t(`audit.operations.${data.operation}`)"
              :icon="t(`audit.operationIcons.${data.operation}`)"
              :severity="severity(data.operation)"
            />
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>

  <Dialog
    :visible="!!selected"
    modal
    :header="t('audit.detail')"
    class="w-[95vw] max-w-2xl"
    @update:visible="selected = null"
  >
    <dl v-if="selected" class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      <dt class="text-muted-color">{{ t('audit.columns.date') }}</dt>
      <dd>{{ formatDateTime(selected.date) }}</dd>
      <dt class="text-muted-color">{{ t('audit.columns.user') }}</dt>
      <dd>{{ selected.username }}</dd>
      <dt class="text-muted-color">{{ t('audit.columns.entity') }}</dt>
      <dd>
        <RouterLink
          v-if="entityRoute(selected)"
          :to="entityRoute(selected)!"
          class="text-primary hover:underline"
        >
          {{ entityLabel(selected.entityType) }} #{{ selected.entityId }}
        </RouterLink>
        <template v-else>{{ entityLabel(selected.entityType) }} #{{ selected.entityId }}</template>
      </dd>
      <dt class="text-muted-color">{{ t('audit.columns.operation') }}</dt>
      <dd>{{ t(`audit.operations.${selected.operation}`) }}</dd>
      <template v-if="selected.field">
        <dt class="text-muted-color">{{ t('audit.columns.field') }}</dt>
        <dd>{{ fieldLabel(selected.field) }}</dd>
      </template>
      <dt class="text-muted-color">{{ t('audit.columns.oldValue') }}</dt>
      <dd class="whitespace-pre-wrap break-words min-w-0">{{ pretty(selected.oldValue) }}</dd>
      <dt class="text-muted-color">{{ t('audit.columns.newValue') }}</dt>
      <dd class="whitespace-pre-wrap break-words min-w-0">{{ pretty(selected.newValue) }}</dd>
    </dl>
  </Dialog>
</template>

<script setup lang="ts">
import { spacedRowClass, spacedRowsPt } from '@/utils/tableRows'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Card, Column, DataTable, Dialog } from 'primevue'
import IconTag from '@/components/layout/IconTag.vue'
import FilterColumnHeader from '@/components/layout/FilterColumnHeader.vue'
import InputDateField from '@/components/layout/fields/InputDateField.vue'
import InputTextField from '@/components/layout/fields/InputTextField.vue'
import SelectField from '@/components/layout/fields/SelectField.vue'
import ListFilterBar from '@/components/layout/ListFilterBar.vue'
import { getAuditLog } from '@/services/api/auditService'
import { useErrorHandler } from '@/utils/errorHandler'
import { formatDate } from '@/utils/dateUtils'
import type { AuditLog } from '@/types/audit'

const { t, te } = useI18n()
const { handleApiError } = useErrorHandler()

const ENTITIES = [
  'Product',
  'Sale',
  'IncomingInvoice',
  'UsedReceipt',
  'PurchaseItem',
  'LedgerEntry',
  'Supplier',
  'Customer',
  'Brand',
  'Category',
]
const OPERATIONS = ['CREATE', 'UPDATE', 'DELETE', 'ALIGN', 'IGNORE']

const entityOptions = computed(() => ENTITIES.map((e) => ({ value: e, label: entityLabel(e) })))
const operationOptions = computed(() =>
  OPERATIONS.map((o) => ({ value: o, label: t(`audit.operations.${o}`) })),
)

const emptyForm = () => ({
  username: undefined as string | undefined,
  entityType: undefined as string | undefined,
  operation: undefined as string | undefined,
  from: undefined as Date | undefined,
  to: undefined as Date | undefined,
})
const form = reactive(emptyForm())
const hasFilters = computed(() => Object.values(form).some((value) => !!value))

const rows = ref<AuditLog[]>([])
const total = ref(0)
const page = ref(0)
const size = ref(15)
const loading = ref(false)
const selected = ref<AuditLog | null>(null)

const entityLabel = (type: string) =>
  te(`audit.entities.${type}`) ? t(`audit.entities.${type}`) : type
// Pagina di dettaglio dell'entità; l'eliminazione definitiva non ha più un documento da aprire
const ENTITY_ROUTES: Record<string, string> = {
  Product: 'product',
  IncomingInvoice: 'incomingInvoice',
  UsedReceipt: 'usedReceipt',
  LedgerEntry: 'ledgerEntry',
}
const entityRoute = (log: AuditLog) => {
  const name = ENTITY_ROUTES[log.entityType]
  return name && log.operation !== 'DELETE'
    ? { name, params: { id: log.entityId }, query: { editable: 'false' } }
    : null
}
const fieldLabel = (field: string) =>
  te(`audit.fields.${field}`) ? t(`audit.fields.${field}`) : field
const SEVERITIES: Record<string, string> = {
  CREATE: 'success',
  DELETE: 'danger',
  ALIGN: 'warn',
  IGNORE: 'secondary',
}
const severity = (op: string) => SEVERITIES[op] ?? 'info'

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
const formatDateTime = (value: string) => `${formatDate(new Date(value))} ${formatTime(value)}`

// Le istantanee di creazione/eliminazione sono JSON: le mostro indentate
const pretty = (value?: string) => {
  if (!value) return '-'
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

const load = async () => {
  loading.value = true
  try {
    const result = await getAuditLog({
      username: form.username?.trim() || undefined,
      entityType: form.entityType,
      operation: form.operation,
      from: formatDate(form.from ?? undefined, '-')
        ?.split('-')
        .reverse()
        .join('-'),
      to: formatDate(form.to ?? undefined, '-')
        ?.split('-')
        .reverse()
        .join('-'),
      page: page.value,
      size: size.value,
    })
    rows.value = result.content
    total.value = result.totalElements
  } catch (error) {
    handleApiError(error)
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  page.value = 0
  load()
}

const onReset = () => Object.assign(form, emptyForm())

// Ricerca automatica al variare dei filtri (con attesa mentre si digita l'utente)
let timer: ReturnType<typeof setTimeout> | undefined
watch(form, () => {
  clearTimeout(timer)
  timer = setTimeout(onSearch, 300)
})

const onPage = (event: { page: number; rows: number }) => {
  page.value = event.page
  size.value = event.rows
  load()
}

onMounted(load)
</script>
