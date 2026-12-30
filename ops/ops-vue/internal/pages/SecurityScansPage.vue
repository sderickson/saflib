<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-2">{{ t(strings.title) }}</AdminPageTitle>

    <p v-if="scans.length === 0" class="saf-admin-empty" data-test="scans-empty">{{ t(strings.none) }}</p>
    <template v-else>
      <p class="text-body-2 text-medium-emphasis mb-4">{{ t(strings.intro) }}</p>
      <AdminPanel>
        <v-table>
          <thead>
            <tr>
              <th>{{ t(strings.status) }}</th>
              <th>{{ t(strings.scan) }}</th>
              <th class="saf-admin-hide-xs">{{ t(strings.ran) }}</th>
              <th>{{ t(strings.findings) }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="s in scans" :key="s.id">
              <tr class="scan-row" data-test="scan-row" :data-status="effective(s)" @click="toggle(s)">
                <td class="text-no-wrap">
                  <v-chip :color="statusColor(effective(s))" size="x-small">{{ t(strings[effective(s)]) }}</v-chip>
                  <v-chip
                    v-if="ackedCount(s) > 0"
                    size="x-small"
                    variant="outlined"
                    class="ml-1"
                    :title="t(strings.reported, { status: t(strings[s.status]) })"
                    data-test="scan-acknowledged"
                  >
                    {{ t(strings.acknowledgedCount, { count: ackedCount(s) }) }}
                  </v-chip>
                  <v-chip v-if="s.stale" color="error" size="x-small" variant="outlined" class="ml-1" data-test="scan-stale">
                    {{ t(strings.stale) }}
                  </v-chip>
                </td>
                <td>
                  <span class="font-weight-medium">{{ s.kind }}</span>
                  <code class="ml-2">{{ s.target }}</code>
                  <v-icon :icon="isOpen(s) ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="16" class="ms-1 text-medium-emphasis" />
                </td>
                <td class="text-no-wrap saf-admin-hide-xs">{{ formatTime(s.ran_at) }}</td>
                <td class="text-no-wrap" data-test="scan-counts">{{ counts(s.summary) }}</td>
              </tr>
              <tr v-if="isOpen(s)" class="scan-detail-row" data-test="scan-detail">
                <td colspan="4">
                  <div class="text-caption text-medium-emphasis mb-2">
                    <template v-if="s.commit">{{ t(strings.commit) }} <code>{{ s.commit.slice(0, 10) }}</code> · </template>
                    <template v-if="s.image">{{ t(strings.image) }} <code data-test="scan-image">{{ s.image }}</code> · </template>
                    <template v-if="s.image_digest">{{ t(strings.digest) }} <code>{{ s.image_digest.slice(0, 19) }}</code> · </template>
                    <!-- Runner-supplied URL: only followed if it's http(s). -->
                    <a v-if="safeUrl(s.report_url)" :href="safeUrl(s.report_url)!" target="_blank" rel="noopener noreferrer">{{ t(strings.report) }}</a>
                  </div>
                  <p v-if="s.untrusted.findings.length === 0" class="text-body-2 text-medium-emphasis ma-0">{{ t(strings.noFindings) }}</p>
                  <template v-else>
                    <p v-if="s.untrusted.findings.length < total(s.summary)" class="text-caption text-medium-emphasis">
                      {{ t(strings.shown, { shown: s.untrusted.findings.length, total: total(s.summary) }) }}
                    </p>
                    <div v-if="hasAckable(s)" class="scan-ack-bar mb-3" data-test="scan-ack-bar">
                      <p class="text-caption text-medium-emphasis mb-2">{{ t(strings.ackIntro) }}</p>
                      <div class="d-flex align-center flex-wrap ga-3">
                        <v-btn size="small" variant="text" data-test="scan-select-all" @click="selectAll(s)">{{ t(strings.selectAll) }}</v-btn>
                        <v-text-field
                          v-model="ackNote"
                          :label="t(strings.ackNote)"
                          density="compact"
                          hide-details
                          maxlength="500"
                          class="scan-ack-note"
                          data-test="scan-ack-note"
                        />
                        <v-select
                          v-model="ackDays"
                          :items="dayOptions"
                          :label="t(strings.ackFor)"
                          density="compact"
                          hide-details
                          class="scan-ack-days"
                        />
                        <v-btn
                          size="small"
                          color="primary"
                          :disabled="selected.size === 0 || !ackNote.trim()"
                          :loading="ack.isPending.value"
                          data-test="scan-ack"
                          @click="acknowledge(s)"
                        >
                          {{ t(strings.acknowledge, { count: selected.size }) }}
                        </v-btn>
                      </div>
                    </div>
                    <!-- Scanner output: plain interpolation only (escaped), never v-html. -->
                    <div v-for="(f, i) in s.untrusted.findings" :key="i" class="scan-finding" data-test="scan-finding">
                      <div class="d-flex align-baseline flex-wrap ga-2">
                        <v-checkbox-btn
                          v-if="ackable(s, f)"
                          :model-value="selected.has(f.rule!)"
                          density="compact"
                          class="flex-grow-0"
                          :title="t(strings.counts)"
                          data-test="scan-finding-select"
                          @update:model-value="toggleRule(f.rule!)"
                        />
                        <v-chip :color="severityColor(f.severity)" size="x-small">{{ f.severity }}</v-chip>
                        <span class="scan-text">{{ f.title }}</span>
                        <v-chip v-if="f.fixable" size="x-small" variant="outlined">{{ t(strings.fixable) }}</v-chip>
                      </div>
                      <div class="text-caption text-medium-emphasis scan-text">
                        {{ [f.rule, f.location].filter(Boolean).join(" · ") }}
                      </div>
                      <div v-if="f.detail" class="text-caption scan-text">{{ f.detail }}</div>
                      <div v-if="ackFor(s, f)" class="text-caption text-success d-flex align-center flex-wrap ga-2" data-test="scan-finding-acked">
                        <span class="scan-text">{{
                          t(strings.ackedUntil, { until: formatDate(ackFor(s, f)!.until), who: ackedBy(ackFor(s, f)!.acked_by), note: ackFor(s, f)!.note })
                        }}</span>
                        <v-btn v-if="!readOnly" size="x-small" variant="text" data-test="scan-ack-withdraw" @click="withdraw(ackFor(s, f)!.id)">{{ t(strings.withdraw) }}</v-btn>
                      </div>
                    </div>
                  </template>

                  <div class="text-overline mt-3">{{ t(strings.history) }}</div>
                  <p v-if="!history" class="text-caption text-medium-emphasis ma-0">{{ t(strings.loadingHistory) }}</p>
                  <div v-for="h in history ?? []" :key="h.id" class="text-caption d-flex ga-3" data-test="scan-history">
                    <span class="text-no-wrap">{{ formatTime(h.ran_at) }}</span>
                    <span :class="`text-${statusColor(h.status)}`">{{ t(strings[h.status]) }}</span>
                    <span class="text-medium-emphasis">{{ counts(h.summary) }}</span>
                  </div>

                  <div v-if="!readOnly" class="mt-3 d-flex align-center flex-wrap ga-2" data-test="scan-remove">
                    <template v-if="confirmingRemove">
                      <span class="text-caption">{{ t(strings.removeConfirm) }}</span>
                      <v-btn size="x-small" color="error" variant="tonal" :loading="removeScan.isPending.value" data-test="scan-remove-confirm" @click="removeIt(s)">
                        {{ t(strings.remove) }}
                      </v-btn>
                      <v-btn size="x-small" variant="text" @click="confirmingRemove = false">{{ t(strings.cancel) }}</v-btn>
                    </template>
                    <v-btn v-else size="x-small" variant="text" class="text-medium-emphasis" data-test="scan-remove-start" @click="confirmingRemove = true">
                      {{ t(strings.removeScan) }}
                    </v-btn>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </v-table>
      </AdminPanel>
    </template>
  </ContentWidth>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import { useOpsReadOnly } from "@saflib/ops-sdk/lib/ops-api";
import { computed, ref } from "vue";
import type { OpsSecurityScanResponse } from "@saflib/ops-spec";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { useAckOpsSecurityScanFindings } from "@saflib/ops-sdk/requests/security-scans/ack";
import { useOpsSecurityScanHistory } from "@saflib/ops-sdk/requests/security-scans/list-history";
import { useRemoveOpsSecurityScan } from "@saflib/ops-sdk/requests/security-scans/remove";
import { useRemoveOpsSecurityScanAck } from "@saflib/ops-sdk/requests/security-scans/remove-ack";
import { useSecurityScansPageLoader } from "./SecurityScans.loader.ts";
import { ops_security_scans as strings } from "./SecurityScans.strings.ts";

const { t } = useReverseT();
const readOnly = useOpsReadOnly();

const { scansQuery } = useSecurityScansPageLoader();
// The status once acknowledged findings are set aside.
const effective = (s: OpsSecurityScanResponse) => s.effective_status ?? s.status;
// Worst first: failed or stale, then warnings, then passes.
const rank = (s: OpsSecurityScanResponse) => (effective(s) === "fail" || s.stale ? 0 : effective(s) === "warn" ? 1 : 2);
const scans = computed(() => [...(scansQuery.data.value?.scans ?? [])].sort((a, b) => rank(a) - rank(b)));

// One scan open at a time, so one history request.
const open = ref<{ kind: string; target: string } | null>(null);
const isOpen = (s: OpsSecurityScanResponse) => open.value?.kind === s.kind && open.value.target === s.target;
function toggle(s: OpsSecurityScanResponse) {
  open.value = isOpen(s) ? null : { kind: s.kind, target: s.target };
  selected.value = new Set();
  confirmingRemove.value = false;
}

type Finding = OpsSecurityScanResponse["untrusted"]["findings"][number];
const acks = computed(() => scansQuery.data.value?.acks ?? []);
const ackFor = (s: OpsSecurityScanResponse, f: Finding) =>
  f.rule ? acks.value.find((a) => a.kind === s.kind && a.target === s.target && a.rule === f.rule) : undefined;
// Only findings that count toward the status are worth acknowledging.
const ackable = (s: OpsSecurityScanResponse, f: Finding) => !readOnly && Boolean(f.rule && f.effect && !ackFor(s, f));
const hasAckable = (s: OpsSecurityScanResponse) => s.untrusted.findings.some((f) => ackable(s, f));
const ackedCount = (s: OpsSecurityScanResponse) => new Set(s.untrusted.findings.filter((f) => ackFor(s, f)).map((f) => f.rule)).size;
const ackedBy = (by: string) => t(by.startsWith("ops_token:") ? strings.acked_by_token : strings.acked_by_admin);

const selected = ref(new Set<string>());
function toggleRule(rule: string) {
  const next = new Set(selected.value);
  if (!next.delete(rule)) next.add(rule);
  selected.value = next;
}
function selectAll(s: OpsSecurityScanResponse) {
  selected.value = new Set(s.untrusted.findings.filter((f) => ackable(s, f)).map((f) => f.rule!));
}

const ackNote = ref("");
const ackDays = ref(90);
const dayOptions = [7, 14, 30, 90, 180, 365].map((days) => ({ value: days, title: t(strings.days, { days }) }));
const ack = useAckOpsSecurityScanFindings();
function acknowledge(s: OpsSecurityScanResponse) {
  ack.mutate(
    {
      kind: s.kind,
      target: s.target,
      rules: [...selected.value],
      note: ackNote.value.trim(),
      until: new Date(Date.now() + ackDays.value * 86_400_000).toISOString(),
    },
    {
      onSuccess: () => {
        selected.value = new Set();
        ackNote.value = "";
      },
    },
  );
}
const remove = useRemoveOpsSecurityScanAck();
const withdraw = (id: string) => remove.mutate({ id });
// Removing asks once more, inline (no browser dialog).
const confirmingRemove = ref(false);
const removeScan = useRemoveOpsSecurityScan();
function removeIt(s: OpsSecurityScanResponse) {
  removeScan.mutate(
    { kind: s.kind, target: s.target },
    {
      onSuccess: () => {
        open.value = null;
        confirmingRemove.value = false;
      },
    },
  );
}
const historyQuery = useOpsSecurityScanHistory(open);
const history = computed(() => historyQuery.data.value?.scans ?? null);

type Summary = OpsSecurityScanResponse["summary"];
const total = (c: Summary) => c.critical + c.high + c.medium + c.low + c.info;
const counts = (c: Summary) =>
  (["critical", "high", "medium", "low"] as const)
    .filter((k) => c[k] > 0)
    .map((k) => `${c[k]} ${k}`)
    .join(" · ") || "—";

const statusColor = (s: string) => ({ pass: "success", warn: "warning", fail: "error" })[s] ?? "grey";
const severityColor = (s: string) => ({ critical: "error", high: "error", medium: "warning", low: "info" })[s] ?? "grey";
const safeUrl = (u: string | null) => (u && /^https?:\/\//i.test(u) ? u : null);
const formatDate = (ts: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(ts));
const formatTime = (ts: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeStyle: "short" }).format(new Date(ts));
</script>

<style scoped>
.scan-row {
  cursor: pointer;
}
.scan-detail-row > td {
  background: #fcfaf3;
  padding: 10px 16px !important;
}
.scan-finding + .scan-finding {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f2eee2;
}
.scan-ack-bar {
  padding: 8px 12px;
  border: 1px solid #f2eee2;
  border-radius: 6px;
  background: #fff;
}
.scan-ack-note {
  min-width: 260px;
  flex: 1 1 260px;
}
.scan-ack-days {
  max-width: 150px;
}
.scan-text {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
