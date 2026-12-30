<template>
  <ContentWidth variant="full">
    <div class="d-flex flex-wrap align-baseline justify-space-between ga-2 mb-4">
      <h1 class="text-h4">{{ t(strings.title) }}</h1>
      <div class="d-flex align-center ga-3 text-body-2 text-medium-emphasis">
        <span v-if="digest">{{ t(strings.checked) }} {{ formatClock(digest.generated_at) }}</span>
        <v-btn
          icon="mdi-refresh"
          variant="text"
          size="small"
          :title="t(strings.refresh)"
          :aria-label="t(strings.refresh)"
          :loading="query.isFetching.value"
          @click="query.refetch()"
        />
      </div>
    </div>

    <v-alert v-if="query.error.value" type="error" variant="tonal" class="mb-4">
      {{ query.error.value.message }}
    </v-alert>
    <v-skeleton-loader v-else-if="!digest" type="article" />

    <template v-if="digest">
      <section class="mb-6" :aria-label="graphsTitle">
        <div class="d-flex justify-space-between align-baseline mb-2">
          <h2 class="overview-heading">{{ graphsTitle }}</h2>
          <router-link v-if="links.metrics && metricsOn" :to="links.metrics" class="text-body-2">{{ t(strings.open_metrics) }}</router-link>
        </div>
        <div v-if="metricsOn" class="overview-graphs">
          <v-card v-for="g in graphs" :key="g.title" class="pa-3">
            <OpsSparkChart :title="g.title" :query="g.query" :unit="g.unit" />
          </v-card>
        </div>
        <div v-else class="overview-graphs" data-test="overview-since-start">
          <v-card v-for="n in sinceStart" :key="n.label" variant="outlined" class="pa-3">
            <div class="text-body-2 text-medium-emphasis">{{ n.label }}</div>
            <div class="text-h5 font-weight-bold">{{ n.value }}</div>
            <div class="text-caption text-medium-emphasis">{{ n.note }}</div>
          </v-card>
        </div>
      </section>

      <AdminPanel class="mb-6">
        <table class="overview-table" data-test="overview-table">
          <tbody v-for="group in groups" :key="group.key">
            <tr class="overview-table__group">
              <th colspan="3" scope="colgroup">{{ group.label }}</th>
            </tr>
            <!-- The whole row opens its page (the name stays a real link for
                 keyboard and middle-click). -->
            <tr
              v-for="tile in group.tiles"
              :key="tile.key"
              class="overview-row"
              :class="[`overview-row--${tile.tone}`, { 'overview-row--link': linkFor(tile.key) }]"
              @click="openRow(tile.key, $event)"
              data-test="overview-tile"
              :data-tone="tile.tone"
            >
              <td class="overview-row__icon"><StatusIcon :tone="tile.tone" /></td>
              <th scope="row" class="overview-row__label">
                <router-link v-if="linkFor(tile.key)" :to="linkFor(tile.key)!">{{ tile.label }}</router-link>
                <span v-else>{{ tile.label }}</span>
              </th>
              <td class="overview-row__note">
                <template v-if="tile.tone !== 'ok' || tile.always_show">
                  <span class="overview-row__value">{{ tile.value }}</span>
                  <span v-if="tile.detail" class="text-medium-emphasis"> · {{ tile.detail }}</span>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </AdminPanel>

      <div class="overview-footer d-flex flex-wrap align-center justify-space-between ga-3">
        <span v-if="ownProduct" class="text-body-2 text-medium-emphasis d-flex flex-wrap align-center ga-2">
          {{ t(strings.builds) }}:
          <template v-for="c in [build.root, build.saflib]" :key="c.label">
            <span>
              {{ c.label }}
              <a v-if="c.href" :href="c.href" target="_blank" rel="noopener noreferrer"><code>{{ c.shortSha }}</code></a>
              <code v-else>{{ c.shortSha }}</code>
            </span>
          </template>
        </span>
        <router-link v-if="links.diagnostics" :to="links.diagnostics" class="text-body-2">{{ t(strings.self_test) }}</router-link>
      </div>
    </template>
  </ContentWidth>
</template>

<script setup lang="ts">
/**
 * The admin home page's content: one list of what needs attention, a status
 * row per area (green, yellow, red, or a neutral to-do; products add their own
 * through tile providers on the server), the slowest and least available
 * endpoints, and the last 24 hours as sparklines. Answers "is everything ok,
 * and if not, where do I look?", so each row links to its detail page via
 * `links`. Mount it as the admin's home route.
 */
import { useReverseT } from "#i18n.ts";
import { useProvidedOpsApi } from "@saflib/ops-sdk/lib/ops-api";
import { computed } from "vue";
import { useRouter, type RouteLocationRaw } from "vue-router";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import StatusIcon from "#internal/components/StatusIcon.vue";
import { LEAST_RELIABLE_ENDPOINTS_QUERY, SLOWEST_ENDPOINTS_QUERY } from "#internal/pages/OpsMetrics.presets.ts";
import { useOpsDigest } from "@saflib/ops-sdk/requests/digest/get";
import OpsSparkChart from "#internal/components/OpsSparkChart.vue";
import { getBuildCommits } from "#internal/components/build-info.ts";
import type { BuildRepoUrls } from "#types/build-repos.ts";
import { ops_overview as strings } from "#internal/components/OpsOverview.strings.ts";

// Under another product's API the build is this site's, not the product's.
const ownProduct = useProvidedOpsApi() === null;
const { t } = useReverseT();

const props = withDefaults(
  defineProps<{
    /**
     * Where each tile leads, by tile key (`issues`, `jobs`,
     * `whatsapp-inbox`, …), plus `metrics` and `diagnostics`.
     */
    links?: Partial<Record<string, RouteLocationRaw>>;
    /** Where each repo's commits live, for the build row's links. */
    repos?: BuildRepoUrls;
  }>(),
  { links: () => ({}) },
);

const GRAPH_REQUESTS = 'sum(rate(http_request_duration_seconds_count{path!="unspecified"}[5m])) * 60';
const GRAPH_P95 = 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{path!="unspecified"}[5m])))';
const GRAPH_MEMORY = 'process_resident_memory_bytes{saf_app!="host"}';

// Over the last day, interactive (hover for each point's time and value).
const graphs = [
  { title: t(strings.requests), query: GRAPH_REQUESTS, unit: "count" as const },
  { title: t(strings.p95), query: GRAPH_P95, unit: "seconds" as const },
  { title: t(strings.memory), query: GRAPH_MEMORY, unit: "bytes" as const },
];

const query = useOpsDigest();
const digest = computed(() => query.data.value?.digest);

const router = useRouter();
function openRow(key: string, event: MouseEvent) {
  const to = linkFor(key);
  // Clicks on the link itself (or inside the note's own links) handle themselves.
  if (!to || (event.target as HTMLElement).closest("a, button")) return;
  void router.push(to);
}

// Endpoint rows open Metrics on the matching ranked query.
const endpointQueries: Record<string, string> = {
  "slowest-endpoint": SLOWEST_ENDPOINTS_QUERY,
  "least-available-endpoint": LEAST_RELIABLE_ENDPOINTS_QUERY,
};
const linkFor = (key: string): RouteLocationRaw | undefined => {
  const q = endpointQueries[key];
  const metrics = props.links.metrics;
  if (q && typeof metrics === "string") return `${metrics}?q=${encodeURIComponent(q)}`;
  return props.links[key];
};

const groups = computed(() => {
  const tiles = digest.value?.tiles ?? [];
  return [
    { key: "system", label: t(strings.system), tiles: tiles.filter((t) => t.group === "system") },
    { key: "traffic", label: t(strings.traffic), tiles: tiles.filter((t) => t.group === "traffic") },
    { key: "customers", label: t(strings.customers), tiles: tiles.filter((t) => t.group === "customers") },
  ].filter((g) => g.tiles.length > 0);
});

const metricsOn = computed(() => !!digest.value?.metrics && !digest.value.metrics.error);
const graphsTitle = computed(() =>
  metricsOn.value || !digest.value
    ? t(strings.last_24h)
    : t(strings.since_start, { time: formatClock(digest.value.process.started_at) }),
);

const formatBytes = (n: number | null) => (n == null ? "—" : `${Math.round(n / 1024 / 1024)} MB`);
const sinceStart = computed(() => {
  const p = digest.value?.process;
  if (!p) return [];
  return [
    { label: t(strings.requests), value: p.requests_total.toLocaleString(), note: t(strings.since_start_note) },
    { label: t(strings.p95), value: p.p95_upper_ms == null ? "—" : `≤ ${p.p95_upper_ms} ms`, note: t(strings.p95_note) },
    { label: t(strings.memory), value: formatBytes(p.rss_bytes), note: t(strings.right_now) },
  ];
});

const build = computed(() => getBuildCommits(props.repos));

const formatClock = (iso: string) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
</script>

<style scoped>
.overview-heading {
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.overview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.overview-table__group th {
  text-align: left;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  padding: 14px 16px 6px;
}
.overview-row td,
.overview-row th {
  padding: 8px 16px;
  border-top: 1px solid var(--saf-admin-row-border, #f2eee2);
  vertical-align: middle;
  text-align: left;
}
.overview-row__icon {
  width: 44px;
  padding-right: 0 !important;
}
.overview-row__label {
  font-weight: 500;
  white-space: nowrap;
  width: 220px;
}
.overview-row--link {
  cursor: pointer;
}
.overview-row--link:hover {
  background: rgba(var(--v-theme-on-surface), 0.03);
}
.overview-row__label a {
  color: inherit;
  text-decoration: none;
}
.overview-row__label a:hover {
  text-decoration: underline;
}
.overview-row__value {
  font-weight: 500;
}
.overview-row--bad .overview-row__value {
  color: rgb(var(--v-theme-error));
}
.overview-graphs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 599px) {
  /* Three small numbers in a row; the notes go. */
  .overview-graphs .v-card {
    padding: 8px 10px !important;
  }
  .overview-graphs .text-h5 {
    font-size: 1.05rem !important;
  }
  .overview-graphs .text-caption {
    display: none;
  }
  /* Rows: icon, then the name with its note underneath. */
  .overview-row {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    border-top: 1px solid var(--saf-admin-row-border, #f2eee2);
  }
  .overview-row td,
  .overview-row th {
    border-top: 0;
    padding: 6px 12px;
  }
  .overview-row__icon {
    grid-row: span 2;
    align-self: start;
    padding-top: 8px !important;
  }
  .overview-row__label {
    width: auto;
    padding-bottom: 0 !important;
  }
  .overview-row__note {
    grid-column: 2;
    padding-top: 0 !important;
    font-size: 0.8125rem;
  }
  .overview-row__note:empty {
    display: none;
  }
}
.overview-graphs :deep(img) {
  width: 100%;
  height: auto;
}
.overview-footer {
  padding: 4px 2px;
}
</style>
