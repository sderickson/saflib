<template>
  <AdminPanel data-test="diagnostics-metrics">
    <template #title>
      <h2>
        <code>{{ t(strings.metrics_title) }}</code>
        <span v-if="data" class="text-body-2 text-medium-emphasis">
          · {{ t(strings.metrics_sub, { time: formatClock(data.started_at), count: data.metrics.length }) }}
        </span>
      </h2>
    </template>
    <template #actions>
        <v-text-field
          v-if="!raw"
          v-model="filter"
          :placeholder="t(strings.metrics_filter)"
          prepend-inner-icon="mdi-magnify"
          clearable
          style="min-width: 240px"
        />
        <v-btn variant="text" size="small" @click="raw = !raw">{{ raw ? t(strings.view_table) : t(strings.view_raw) }}</v-btn>
    </template>
    <v-progress-linear v-if="query.isPending.value" indeterminate />
    <pre v-if="raw && data?.raw" class="metrics-raw">{{ data.raw }}</pre>
    <v-table v-else-if="data" density="compact" class="metrics-table">
      <thead>
        <tr>
          <th>{{ t(strings.metric_cols.metric) }}</th>
          <th>{{ t(strings.metric_cols.distribution) }}</th>
          <th class="saf-admin-hide-xs">{{ t(strings.metric_cols.summary) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in rows" :key="m.name" data-test="metric-row">
          <td>
            <code class="text-body-2">{{ m.name }}</code>
            <div class="text-caption text-medium-emphasis">{{ m.type }} · {{ t(strings.series, { count: m.series }) }}</div>
          </td>
          <td>
            <div v-if="m.histogram" class="metrics-bars" role="img" :aria-label="`${m.name} buckets`">
              <span
                v-for="b in m.histogram.buckets"
                :key="b.le"
                class="metrics-bar"
                :class="{ 'metrics-bar--p95': b.le === m.histogram.p95_le }"
                :style="{ height: `${barHeight(b.count, m.histogram.buckets)}%` }"
                :title="`≤ ${formatMetricValue(m.name, b.le)}: ${b.count}`"
              />
            </div>
            <span v-else class="text-body-2">{{ formatMetricValue(m.name, m.total) }}</span>
            <div v-if="m.histogram" class="text-caption text-medium-emphasis saf-admin-only-xs">
              p95 ≤ {{ formatMetricValue(m.name, m.histogram.p95_le) }} · {{ formatMetricValue("count", m.histogram.count) }} obs
            </div>
          </td>
          <td class="text-caption text-medium-emphasis saf-admin-hide-xs">
            <template v-if="m.histogram">
              {{ formatMetricValue("count", m.histogram.count) }} obs · mean
              {{ formatMetricValue(m.name, m.histogram.count ? m.histogram.sum / m.histogram.count : null) }} · p95 ≤
              {{ formatMetricValue(m.name, m.histogram.p95_le) }}
            </template>
            <template v-else>{{ m.help }}</template>
          </td>
        </tr>
      </tbody>
    </v-table>
  </AdminPanel>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import { computed, ref } from "vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import { useOpsDiagnosticMetrics } from "@saflib/ops-sdk/requests/diagnostics/get-metrics";
import { formatMetricValue } from "./metric-format.ts";
import { ops_diagnostics as strings } from "./Diagnostics.strings.ts";

const { t } = useReverseT();

const raw = ref(false);
const filter = ref("");
const query = useOpsDiagnosticMetrics(raw);
const data = computed(() => query.data.value);
const rows = computed(() => {
  const f = (filter.value ?? "").trim().toLowerCase();
  return (data.value?.metrics ?? []).filter((m) => !f || m.name.toLowerCase().includes(f));
});

const barHeight = (count: number, buckets: { count: number }[]) => {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  return Math.max(4, Math.round((count / max) * 100));
};
const formatClock = (iso: string) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
</script>

<style scoped>
.metrics-raw {
  margin: 0;
  padding: 12px 16px;
  max-height: 480px;
  overflow: auto;
  font-size: 0.75rem;
  white-space: pre;
}
.metrics-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 28px;
  min-width: 120px;
}
.metrics-bar {
  flex: 1 1 0;
  min-width: 4px;
  background: rgba(var(--v-theme-primary), 0.35);
  border-radius: 1px;
}
.metrics-bar--p95 {
  background: rgb(var(--v-theme-primary));
}
</style>
