<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-4">{{ t(strings.page_title) }}</AdminPageTitle>
    <v-alert v-if="data && !data.configured && !data.external" type="warning" variant="tonal" density="compact" data-test="backups-off">
      {{ t(strings.not_configured) }}
    </v-alert>
    <AdminPanel v-if="data?.external" class="mb-4" data-test="backups-external">
      <div class="px-4 pt-3">
        <div class="text-subtitle-1 font-weight-medium">{{ t(strings.external_title) }}</div>
        <div class="text-body-2 text-medium-emphasis">{{ data.external.description }}</div>
      </div>
      <p v-if="data.external.error" class="text-error text-body-2 pa-4 ma-0" data-test="backups-external-error">
        {{ t(strings.external_error, { error: data.external.error }) }}
      </p>
      <p v-else-if="!data.external.backups.length" class="saf-admin-empty pa-4 ma-0">{{ t(strings.external_none) }}</p>
      <div v-else class="backups-external__list">
        <v-table density="compact" hover>
          <thead>
            <tr>
              <th>{{ t(strings.cols.when) }}</th>
              <th>{{ t(strings.external_name) }}</th>
              <th class="text-end">{{ t(strings.cols.size) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in data.external.backups" :key="b.name" data-test="backups-external-row">
              <td class="text-no-wrap">{{ formatShortDateTime(b.created_at) }}</td>
              <td class="saf-admin-mono">
                <a v-if="b.url" :href="b.url" target="_blank" rel="noopener noreferrer">{{ b.name }}</a>
                <template v-else>{{ b.name }}</template>
              </td>
              <td class="text-end text-no-wrap">{{ bytes(b.size_bytes) }}</td>
            </tr>
          </tbody>
        </v-table>
      </div>
    </AdminPanel>
    <template v-if="data?.configured">
      <div class="d-flex align-center ga-3 mb-4 flex-wrap">
        <v-btn icon="mdi-chevron-left" size="small" variant="text" :aria-label="'Previous month'" @click="shiftMonth(-1)" />
        <span class="text-subtitle-1 font-weight-medium backups-month">{{ monthLabel }}</span>
        <v-btn icon="mdi-chevron-right" size="small" variant="text" :aria-label="'Next month'" @click="shiftMonth(1)" />
        <v-spacer />
        <span class="text-caption text-medium-emphasis">{{ data.retention_days ? t(strings.retention, { days: data.retention_days }) : "" }}</span>
        <v-btn
          v-if="!readOnly"
          color="primary"
          variant="flat"
          size="small"
          prepend-icon="mdi-database-arrow-up-outline"
          :loading="run.isPending.value || anyRunning"
          data-test="backups-run"
          @click="run.mutate()"
        >
          {{ t(strings.back_up_now) }}
        </v-btn>
      </div>

      <div class="backups-layout">
        <AdminPanel padded class="backups-calendar" data-test="backups-calendar">
          <div class="backups-grid">
            <div v-for="w in t(strings.weekdays)" :key="w" class="backups-weekday">{{ w }}</div>
            <div v-for="n in leadingBlanks" :key="`b${n}`" />
            <button
              v-for="d in monthDays"
              :key="d.key"
              type="button"
              class="backups-day"
              :class="{ 'backups-day--selected': d.key === selectedDay, 'backups-day--today': d.key === todayKey }"
              :data-test="`backups-day-${d.key}`"
              @click="selectedDay = d.key"
            >
              <span class="backups-day__num">{{ d.date.getUTCDate() }}</span>
              <span class="backups-day__dot" :class="`backups-dot--${d.tone}`" />
            </button>
          </div>
          <div class="backups-legend">
            <span v-for="(label, tone) in t(strings.legend)" :key="tone"><span class="backups-day__dot" :class="`backups-dot--${tone}`" /> {{ label }}</span>
          </div>
        </AdminPanel>

        <AdminPanel class="backups-runs" data-test="backups-runs">
          <div v-if="selectedDay" class="d-flex align-center ga-2 px-4 pt-3 text-body-2 text-medium-emphasis">
            {{ t(strings.showing_day, { day: selectedLabel }) }}
            <v-btn size="x-small" variant="text" @click="selectedDay = null">{{ t(strings.show_all) }}</v-btn>
          </div>
          <p v-if="!shownRuns.length" class="saf-admin-empty pa-4 ma-0">
            {{ selectedDay ? t(strings.no_backups_day) : t(strings.no_backups) }}
          </p>
          <v-table v-else density="compact" hover>
            <thead>
              <tr>
                <th>{{ t(strings.cols.when) }}</th>
                <th>{{ t(strings.cols.kind) }}</th>
                <th>{{ t(strings.cols.verified) }}</th>
                <th class="text-end">{{ t(strings.cols.databases) }}</th>
                <th class="text-end">{{ t(strings.cols.size) }}</th>
                <th class="text-end saf-admin-hide-xs">{{ t(strings.cols.rows) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in shownRuns" :key="r.key" class="backups-run" data-test="backups-run" @click="openRunKey = r.key">
                <td class="text-no-wrap">{{ formatShortDateTime(r.started_at) }}</td>
                <td>{{ t(strings.tags[r.tag] ?? r.tag) }}</td>
                <td class="text-no-wrap" :title="t(strings.run_state_hints[runState(r)])">
                  <StatusIcon :tone="stateTone(runState(r))" size="16" />
                  <span class="ms-1">{{ t(strings.run_states[runState(r)]) }}</span>
                </td>
                <td class="text-end">{{ r.backups.length }}</td>
                <td class="text-end text-no-wrap">{{ bytes(r.size_bytes) }}</td>
                <td class="text-end saf-admin-hide-xs">{{ r.rows.toLocaleString() }}</td>
              </tr>
            </tbody>
          </v-table>
        </AdminPanel>
      </div>
    </template>

    <v-dialog :model-value="!!openRun" max-width="960" scrollable @update:model-value="(v: boolean) => !v && (openRunKey = null)">
      <v-card v-if="openRun" height="min(85vh, 900px)" data-test="backups-dialog">
        <v-card-title class="text-subtitle-1">
          {{ t(strings.dialog_title, { kind: t(strings.tags[openRun.tag] ?? openRun.tag), when: formatShortDateTime(openRun.started_at) }) }}
        </v-card-title>
        <v-tabs v-model="openDb" density="compact" show-arrows class="flex-0-0">
          <v-tab v-for="b in openRun.backups" :key="b.id" :value="b.id" data-test="backups-db-tab">
            <StatusIcon :tone="toneOf(b)" size="14" class="me-1" />{{ b.database }}
          </v-tab>
        </v-tabs>
        <v-divider />
        <v-card-text v-if="openBackup" class="pt-4">
          <ul v-if="openBackup.problems.length || openBackup.error" class="backups-problems">
            <li v-for="p in openBackup.problems" :key="p">{{ p }}</li>
            <li v-if="openBackup.error">{{ openBackup.error }}</li>
          </ul>
          <p v-if="openBackup.acked_at" class="text-body-2 text-medium-emphasis" data-test="backups-acked">
            <v-icon icon="mdi-check-circle-outline" size="16" class="me-1" />
            {{ t(strings.acked, { when: formatShortDateTime(openBackup.acked_at), who: ackedBy(openBackup.acked_by) }) }}<template v-if="openBackup.ack_note">: {{ openBackup.ack_note }}</template>
          </p>
          <div v-else-if="!readOnly && canAck(openBackup)" class="backups-ack" data-test="backups-ack">
            <p class="text-body-2 text-medium-emphasis mb-2">{{ t(strings.ack_hint) }}</p>
            <div class="d-flex flex-wrap align-center ga-2">
              <v-text-field
                v-model="ackNote"
                :label="t(strings.ack_note)"
                density="compact"
                hide-details
                maxlength="500"
                class="backups-ack__note"
                data-test="backups-ack-note"
              />
              <v-btn color="primary" variant="flat" :loading="ack.isPending.value" data-test="backups-ack-button" @click="acknowledge(openBackup)">
                {{ t(strings.ack) }}
              </v-btn>
            </div>
            <p v-if="ack.error.value" class="text-error text-body-2 mt-2">{{ ack.error.value.message }}</p>
          </div>
          <AdminDetails dense class="backups-facts" data-test="backups-facts">
            <dt>{{ t(strings.size) }}</dt>
            <dd>{{ bytes(openBackup.size_bytes) }} <span class="text-medium-emphasis">({{ bytes(openBackup.raw_bytes) }} uncompressed)</span></dd>
            <dt>{{ t(strings.migration) }}</dt>
            <dd class="saf-admin-mono">{{ openBackup.migration ?? "—" }}</dd>
            <dt>{{ t(strings.hash) }}</dt>
            <dd>
              <button
                v-if="openBackup.sha256"
                type="button"
                class="backups-hash saf-admin-mono"
                :title="openBackup.sha256"
                data-test="backups-hash"
                @click="copyHash(openBackup.sha256)"
              >
                {{ openBackup.sha256.slice(0, 12) }}…
                <v-icon :icon="copied === openBackup.sha256 ? 'mdi-check' : 'mdi-content-copy'" size="14" class="ms-1" />
                <span v-if="copied === openBackup.sha256" class="text-caption text-medium-emphasis ms-1">{{ t(strings.copied) }}</span>
              </button>
              <span v-else>—</span>
            </dd>
            <dt />
            <dd class="text-medium-emphasis">
              {{
                openBackup.verified_at
                  ? t(openBackup.verified_ok ? strings.verified_match : strings.verified_mismatch, { at: formatShortDateTime(openBackup.verified_at) })
                  : t(strings.not_verified)
              }}
            </dd>
          </AdminDetails>
          <v-table v-if="tableRows.length" density="compact" class="mt-4" data-test="backups-tables">
            <thead>
              <tr>
                <th>{{ t(strings.table_cols.table) }}</th>
                <th class="text-end">{{ t(strings.table_cols.rows) }}</th>
                <th class="saf-admin-hide-xs">{{ t(strings.table_cols.range) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tableRows" :key="row.name" data-test="backups-table-row">
                <td class="saf-admin-mono">{{ row.name }}</td>
                <td class="text-end">{{ row.rows.toLocaleString() }}</td>
                <td class="saf-admin-hide-xs text-no-wrap">
                  <template v-if="row.range">
                    {{ row.range.from }}
                    <v-icon icon="mdi-arrow-right" size="14" class="mx-1 text-medium-emphasis" />
                    {{ row.range.to }}
                  </template>
                  <span v-else class="text-medium-emphasis">—</span>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="openRunKey = null">{{ t(strings.close) }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </ContentWidth>
</template>

<script setup lang="ts">
import AdminDetails from "@saflib/vue/components/admin/AdminDetails.vue";
import { useReverseT } from "#i18n.ts";
import { useOpsReadOnly } from "@saflib/ops-sdk/lib/ops-api";
import { useBackupsPageLoader } from "./Backups.loader.ts";
import { computed, ref, watch } from "vue";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { formatShortDate } from "@saflib/vue/lib/date-format";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import type { OpsBackupResponse } from "@saflib/ops-spec";
import { useAckOpsBackup } from "@saflib/ops-sdk/requests/backups/ack";
import { useRunOpsBackups } from "@saflib/ops-sdk/requests/backups/run";
import StatusIcon from "#internal/components/StatusIcon.vue";
import { formatBytes } from "./metric-format.ts";
import { dayTone, effectiveStatus, groupBackupRuns, tableDateRange, type BackupRun } from "./backup-runs.ts";
import { ops_backups as strings } from "./Backups.strings.ts";

const { t } = useReverseT();
const readOnly = useOpsReadOnly();

const { backupsQuery: query } = useBackupsPageLoader();
const run = useRunOpsBackups();
const data = computed(() => query.data.value);
const backups = computed(() => data.value?.backups ?? []);
const anyRunning = computed(() => backups.value.some((b) => b.status === "running"));

const dayKey = (iso: string | Date) => new Date(iso).toISOString().slice(0, 10);
const todayKey = dayKey(new Date());
const month = ref(new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)));
const selectedDay = ref<string | null>(null);
const shiftMonth = (n: number) => {
  month.value = new Date(Date.UTC(month.value.getUTCFullYear(), month.value.getUTCMonth() + n, 1));
};
const monthLabel = computed(() => month.value.toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: "UTC" }));

const byDay = computed(() => {
  const m = new Map<string, OpsBackupResponse[]>();
  for (const b of backups.value) {
    const k = dayKey(b.started_at);
    m.set(k, [...(m.get(k) ?? []), b]);
  }
  return m;
});

type Tone = "ok" | "suspicious" | "failed" | "none";
const monthDays = computed(() => {
  const y = month.value.getUTCFullYear();
  const mo = month.value.getUTCMonth();
  const count = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(y, mo, i + 1));
    const key = dayKey(date);
    const tone: Tone = dayTone(byDay.value.get(key) ?? []);
    return { key, date, tone };
  });
});
// Monday-first grid.
const leadingBlanks = computed(() => (month.value.getUTCDay() + 6) % 7);

const runs = computed(() => groupBackupRuns(backups.value));
const shownRuns = computed(() =>
  selectedDay.value ? runs.value.filter((r) => dayKey(r.started_at) === selectedDay.value) : runs.value,
);
// By key, so the dialog shows fresh data (an acknowledgement) after a refetch.
const openRunKey = ref<string | null>(null);
const openRun = computed(() => runs.value.find((r) => r.key === openRunKey.value) ?? null);
const openDb = ref<string | null>(null);
watch(openRunKey, () => {
  openDb.value = openRun.value?.backups[0]?.id ?? null;
});
const openBackup = computed(() => openRun.value?.backups.find((b) => b.id === openDb.value) ?? null);
const tableRows = computed(() =>
  Object.entries(openBackup.value?.tables ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, t]) => ({
      name,
      rows: t.rows,
      range: tableDateRange(t, formatShortDate),
    })),
);
const selectedLabel = computed(() =>
  selectedDay.value
    ? new Date(`${selectedDay.value}T00:00:00Z`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })
    : "",
);
watch(month, (m) => {
  if (selectedDay.value && !selectedDay.value.startsWith(dayKey(m).slice(0, 7))) selectedDay.value = null;
});

const toneOf = (b: OpsBackupResponse): "ok" | "warn" | "bad" => {
  const s = effectiveStatus(b);
  return s === "ok" || s === "acked" ? "ok" : s === "failed" ? "bad" : "warn";
};

const ack = useAckOpsBackup();
const ackNote = ref("");
watch(openDb, () => {
  ackNote.value = "";
});
const canAck = (b: OpsBackupResponse) => (b.status === "failed" || b.status === "suspicious") && !b.acked_at;
const ackedBy = (by: string | null) => t(by?.startsWith("ops_token:") ? strings.acked_by_token : strings.acked_by_admin);
function acknowledge(b: OpsBackupResponse) {
  ack.mutate({ id: b.id, note: ackNote.value.trim() || undefined });
}
/** One state per run: failures and mismatches first, then "looks wrong", then verified vs only checked. */
function runState(r: BackupRun): string {
  if (r.status === "running") return "running";
  if (r.status === "failed") return "failed";
  if (r.verified === false) return "mismatch";
  if (r.status === "suspicious") return "suspicious";
  if (r.acknowledged) return "acknowledged";
  return r.verified ? "verified" : "checked";
}
const stateTone = (state: string): "ok" | "warn" | "bad" =>
  state === "verified" || state === "checked" || state === "acknowledged" ? "ok" : state === "failed" || state === "mismatch" ? "bad" : "warn";
const copied = ref<string | null>(null);
async function copyHash(hash: string) {
  await navigator.clipboard.writeText(hash);
  copied.value = hash;
  setTimeout(() => {
    if (copied.value === hash) copied.value = null;
  }, 1500);
}
const bytes = (n: number | null) => (n === null ? "—" : formatBytes(n));
</script>

<style scoped>
.backups-layout {
  display: grid;
  grid-template-columns: minmax(280px, 380px) 1fr;
  gap: 16px;
  align-items: start;
}
@media (max-width: 760px) {
  .backups-layout {
    grid-template-columns: 1fr;
  }
}
.backups-external__list {
  max-height: 420px;
  overflow-y: auto;
}
.backups-month {
  min-width: 140px;
  text-align: center;
}
.backups-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}
.backups-ack {
  margin-bottom: 16px;
}
.backups-ack__note {
  min-width: 240px;
  flex: 1 1 240px;
}
.backups-weekday {
  font-size: 0.6875rem;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  padding-bottom: 4px;
}
.backups-day {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 0;
  border-radius: 8px;
  border: 1px solid transparent;
  background: none;
  cursor: pointer;
  font: inherit;
}
.backups-day:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}
.backups-day--selected {
  border-color: rgb(var(--v-theme-primary));
}
.backups-day--today .backups-day__num {
  font-weight: 700;
}
.backups-day__num {
  font-size: 0.8125rem;
}
.backups-day__dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  vertical-align: middle;
}
.backups-dot--ok {
  background: rgb(var(--v-theme-success));
}
.backups-dot--suspicious {
  background: rgb(var(--v-theme-warning));
}
.backups-dot--failed {
  background: rgb(var(--v-theme-error));
}
.backups-dot--none {
  background: rgba(var(--v-theme-on-surface), 0.12);
}
.backups-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.backups-run {
  cursor: pointer;
}
.backups-problems {
  margin: 0 0 8px 18px;
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-warning));
}
.backups-facts {
  margin: 8px 0 0;
  padding: 12px 16px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}
.backups-hash {
  display: inline-flex;
  align-items: center;
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}
.backups-hash:hover {
  text-decoration: underline;
}
</style>
