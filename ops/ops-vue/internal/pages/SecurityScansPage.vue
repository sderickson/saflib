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
              <tr class="scan-row" data-test="scan-row" :data-status="s.status" @click="toggle(s)">
                <td class="text-no-wrap">
                  <v-chip :color="statusColor(s.status)" size="x-small">{{ t(strings[s.status]) }}</v-chip>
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
                    <template v-if="s.image_digest">{{ t(strings.image) }} <code>{{ s.image_digest.slice(0, 19) }}</code> · </template>
                    <!-- Runner-supplied URL: only followed if it's http(s). -->
                    <a v-if="safeUrl(s.report_url)" :href="safeUrl(s.report_url)!" target="_blank" rel="noopener noreferrer">{{ t(strings.report) }}</a>
                  </div>
                  <p v-if="s.untrusted.findings.length === 0" class="text-body-2 text-medium-emphasis ma-0">{{ t(strings.noFindings) }}</p>
                  <template v-else>
                    <p v-if="s.untrusted.findings.length < total(s.summary)" class="text-caption text-medium-emphasis">
                      {{ t(strings.shown, { shown: s.untrusted.findings.length, total: total(s.summary) }) }}
                    </p>
                    <!-- Scanner output: plain interpolation only (escaped), never v-html. -->
                    <div v-for="(f, i) in s.untrusted.findings" :key="i" class="scan-finding" data-test="scan-finding">
                      <div class="d-flex align-baseline flex-wrap ga-2">
                        <v-chip :color="severityColor(f.severity)" size="x-small">{{ f.severity }}</v-chip>
                        <span class="scan-text">{{ f.title }}</span>
                        <v-chip v-if="f.fixable" size="x-small" variant="outlined">{{ t(strings.fixable) }}</v-chip>
                      </div>
                      <div class="text-caption text-medium-emphasis scan-text">
                        {{ [f.rule, f.location].filter(Boolean).join(" · ") }}
                      </div>
                      <div v-if="f.detail" class="text-caption scan-text">{{ f.detail }}</div>
                    </div>
                  </template>

                  <div class="text-overline mt-3">{{ t(strings.history) }}</div>
                  <p v-if="!history" class="text-caption text-medium-emphasis ma-0">{{ t(strings.loadingHistory) }}</p>
                  <div v-for="h in history ?? []" :key="h.id" class="text-caption d-flex ga-3" data-test="scan-history">
                    <span class="text-no-wrap">{{ formatTime(h.ran_at) }}</span>
                    <span :class="`text-${statusColor(h.status)}`">{{ t(strings[h.status]) }}</span>
                    <span class="text-medium-emphasis">{{ counts(h.summary) }}</span>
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
import { computed, ref } from "vue";
import type { OpsSecurityScanResponse } from "@saflib/ops-spec";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { useOpsSecurityScanHistory } from "#internal/requests/queries.ts";
import { useSecurityScansPageLoader } from "./SecurityScans.loader.ts";
import { ops_security_scans as strings } from "./SecurityScans.strings.ts";

const { t } = useReverseT();

const { scansQuery } = useSecurityScansPageLoader();
// Worst first: failed or stale, then warnings, then passes.
const rank = (s: OpsSecurityScanResponse) => (s.status === "fail" || s.stale ? 0 : s.status === "warn" ? 1 : 2);
const scans = computed(() => [...(scansQuery.data.value?.scans ?? [])].sort((a, b) => rank(a) - rank(b)));

// One scan open at a time, so one history request.
const open = ref<{ kind: string; target: string } | null>(null);
const isOpen = (s: OpsSecurityScanResponse) => open.value?.kind === s.kind && open.value.target === s.target;
function toggle(s: OpsSecurityScanResponse) {
  open.value = isOpen(s) ? null : { kind: s.kind, target: s.target };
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
.scan-text {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
