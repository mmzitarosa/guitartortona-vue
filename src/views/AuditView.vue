<template>
  <Card class="min-w-0">
    <template #title>{{ t('audit.title') }}</template>
    <template #content>
      <ListFilterBar :hasFilters class="mb-4" @clear="onReset">
        <SelectField
          v-model="period"
          inputId="audit-period"
          :options="periodOptions"
          optionValue="value"
          optionLabel="label"
          showClear
          :label="t('audit.filters.period')"
          class="w-full md:w-48"
        />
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
        :value="groups"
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
        @rowSelect="(e: { data: AuditGroup }) => (selected = e.data)"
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
        <Column class="w-[55%] md:w-[27%]">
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
              {{ entityName(data) }}
            </RouterLink>
            <p v-else class="truncate">{{ entityName(data) }}</p>
            <p class="truncate text-xs text-muted-color">
              {{ entityLabel(data.entityType) }} · {{ data.username }}
            </p>
            <!-- Sotto md le modifiche non hanno colonna propria: stanno sotto utente, nell'ordine della tabella larga -->
            <p
              v-for="change in visibleChanges(data)"
              :key="change.field"
              class="truncate text-xs text-muted-color md:hidden"
            >
              {{ changeText(change) }}
            </p>
          </template>
        </Column>
        <Column
          class="w-[48%] xl:w-[46%]"
          headerClass="hidden md:table-cell"
          bodyClass="hidden md:table-cell"
          :header="t('audit.columns.changes')"
        >
          <template #body="{ data }">
            <p
              v-for="change in visibleChanges(data)"
              :key="change.field"
              class="truncate"
              v-tooltip="changeText(change)"
              v-tooltip-if-truncated
            >
              <span class="font-medium">{{ fieldLabel(change.field) }}:</span>
              <span class="text-muted-color"
                >{{ fieldValue(change.field, change.oldValue) }} →</span
              >
              {{ fieldValue(change.field, change.newValue) }}
            </p>
            <p v-if="hiddenChanges(data)" class="text-xs text-muted-color">
              {{ t('audit.moreChanges', { count: hiddenChanges(data) }) }}
            </p>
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
    <template v-if="selected">
      <p class="mb-4">{{ sentence(selected) }}</p>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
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
            {{ entityName(selected) }}
          </RouterLink>
          <template v-else>{{ entityName(selected) }}</template>
          <span class="text-muted-color"> · {{ entityLabel(selected.entityType) }}</span>
        </dd>
        <dt class="text-muted-color">{{ t('audit.columns.operation') }}</dt>
        <dd>{{ t(`audit.operations.${selected.operation}`) }}</dd>
        <template v-for="change in selected.changes" :key="change.field">
          <dt class="text-muted-color">{{ fieldLabel(change.field) }}</dt>
          <dd class="min-w-0 break-words">
            <span class="text-muted-color">{{ fieldValue(change.field, change.oldValue) }} → </span>
            {{ fieldValue(change.field, change.newValue) }}
          </dd>
        </template>
        <template v-if="!selected.changes.length">
          <dt class="text-muted-color">{{ t('audit.columns.oldValue') }}</dt>
          <dd class="whitespace-pre-wrap break-words min-w-0">{{ pretty(selected.oldValue) }}</dd>
          <dt class="text-muted-color">{{ t('audit.columns.newValue') }}</dt>
          <dd class="whitespace-pre-wrap break-words min-w-0">{{ pretty(selected.newValue) }}</dd>
        </template>
      </dl>
    </template>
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
import { formatCurrency } from '@/utils/currencyUtils'
import { groupAuditLogs } from '@/utils/auditGroups'
import type { AuditGroup, AuditLog } from '@/types/audit'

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
const groups = computed(() => groupAuditLogs(rows.value))
const selected = ref<AuditGroup | null>(null)

const entityLabel = (type: string) =>
  te(`audit.entities.${type}`) ? t(`audit.entities.${type}`) : type
// Pagina di dettaglio dell'entità; l'eliminazione definitiva non ha più un documento da aprire
const ENTITY_ROUTES: Record<string, string> = {
  Product: 'product',
  IncomingInvoice: 'incomingInvoice',
  UsedReceipt: 'usedReceipt',
  LedgerEntry: 'ledgerEntry',
}
const entityRoute = (log: AuditGroup) => {
  const name = ENTITY_ROUTES[log.entityType]
  return name && log.operation !== 'DELETE'
    ? { name, params: { id: log.entityId }, query: { editable: 'false' } }
    : null
}
const fieldLabel = (field: string) =>
  te(`audit.fields.${field}`) ? t(`audit.fields.${field}`) : field
const entityName = (group: AuditGroup) =>
  group.entityName || `${entityLabel(group.entityType)} #${group.entityId}`

const PRICE_FIELDS = ['price', 'purchasePrice']
const fieldValue = (field: string, value?: string) =>
  value == null || value === ''
    ? t('audit.emptyValue')
    : PRICE_FIELDS.includes(field) && !isNaN(Number(value))
      ? (formatCurrency(Number(value)) ?? value)
      : value

type Change = AuditGroup['changes'][number]
const changeText = (change: Change) =>
  `${fieldLabel(change.field)}: ${fieldValue(change.field, change.oldValue)} → ${fieldValue(change.field, change.newValue)}`

// In tabella al massimo due modifiche per voce, il resto sta nel dettaglio
const MAX_CHANGES = 2
const visibleChanges = (group: AuditGroup) => group.changes.slice(0, MAX_CHANGES)
const hiddenChanges = (group: AuditGroup) => Math.max(0, group.changes.length - MAX_CHANGES)

const sentence = (group: AuditGroup) =>
  t(`audit.sentences.${group.operation}`, {
    user: group.username || t('audit.unknownUser'),
    entity: entityLabel(group.entityType).toLowerCase(),
    name: entityName(group),
  })

const PERIOD_DAYS: Record<string, number> = { today: 1, last7Days: 7 }
const periodOptions = computed(() =>
  Object.keys(PERIOD_DAYS).map((value) => ({ value, label: t(`audit.filters.${value}`) })),
)
const periodStart = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() - (days - 1))
  return date
}
// Il periodo rapido è un'abbreviazione dei filtri data: risulta selezionato solo finché le date coincidono
const period = computed<string | undefined>({
  get: () =>
    Object.keys(PERIOD_DAYS).find(
      (key) =>
        form.from?.toDateString() === periodStart(PERIOD_DAYS[key]).toDateString() &&
        form.to?.toDateString() === new Date().toDateString(),
    ),
  set: (value) => {
    form.from = value ? periodStart(PERIOD_DAYS[value]) : undefined
    form.to = value ? new Date() : undefined
  },
})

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
