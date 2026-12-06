<template>
  <v-container>
    <v-row>
      <v-col>
        <div class="d-flex align-center justify-space-between mb-4">
          <div class="d-flex align-center ga-2">
            <h1 class="text-h4">History</h1>
          </div>
          <v-btn
            color="primary"
            :loading="isScanning"
            :disabled="isScanning"
            @click="runScan"
          >
            Scan next
          </v-btn>
        </div>

        <v-progress-linear v-if="isLoading" indeterminate class="mb-4" />

        <v-alert v-if="listError" type="error" class="mb-4">
          Error loading commits: {{ listError.message }}
        </v-alert>
        <v-alert v-if="scanError" type="error" class="mb-4">
          Scan failed: {{ scanError.message }}
        </v-alert>
        <v-alert v-if="scanResult" type="success" class="mb-4" density="compact">
          Scanned {{ scanResult.scanned.length }}, skipped
          {{ scanResult.skipped.length }}, failed
          {{ scanResult.failed.length }}.
        </v-alert>

        <DebtTrendChart
          v-if="commits && commits.length > 0"
          class="mb-4"
          :commits="commits"
          :head-hash="checkout?.hash ?? null"
          :current-branch="checkout?.branch ?? null"
        />

        <v-data-table
          v-if="commits && commits.length > 0"
          :headers="headers"
          :items="commits"
          item-value="hash"
          class="elevation-1"
        >
          <template #[`item.health`]="{ item }">
            <v-chip :color="commitHealth(item).color" size="small">
              {{ commitHealth(item).label }}
            </v-chip>
          </template>

          <template #[`item.hash`]="{ item }">
            <code>{{ shortHash(item.hash) }}</code>
          </template>

          <template #[`item.message`]="{ item }">
            {{ firstLine(item.message) }}
          </template>

          <template #[`item.authored_at`]="{ item }">
            {{ formatDateTime(item.authored_at) }}
          </template>

          <template #[`item.debt`]="{ item }">
            <v-tooltip location="top">
              <template #activator="{ props: tip }">
                <span v-bind="tip">{{ item.summary_metrics.debt_count }}</span>
              </template>
              <span>
                dead {{ item.summary_metrics.issue_counts_by_kind["dead-code"] }} ·
                oversized
                {{ item.summary_metrics.issue_counts_by_kind["oversized-file"] }} ·
                layout
                {{ item.summary_metrics.issue_counts_by_kind["package-layout"] }}
              </span>
            </v-tooltip>
          </template>

          <template #[`item.summary_metrics`]="{ item }">
            {{ formatLoc(item.summary_metrics.source_lines) }} src /
            {{ formatLoc(item.summary_metrics.test_lines) }} test LOC ·
            {{ item.summary_metrics.test_case_count }} tests ·
            {{ item.summary_metrics.export_count }} exports
          </template>

          <template #[`item.actions`]="{ item }">
            <v-btn size="small" variant="text" :to="detailTo(item.hash)">
              Detail
            </v-btn>
            <v-btn size="small" variant="text" :to="compareTo(item.hash)">
              Compare
            </v-btn>
          </template>

          <template #bottom></template>
        </v-data-table>

        <p v-else-if="!isLoading && !listError" class="text-body-1">
          No analyzed commits yet. Run a scan to ingest history.
        </p>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useCheckout } from "@saflib/dev-site-sdk/requests/checkout/get";
import { useCommits } from "@saflib/dev-site-sdk/requests/commits/list";
import { useScan } from "@saflib/dev-site-sdk/requests/scan/execute";
import { commitHealth } from "../health";
import { formatLoc } from "../format-loc";
import DebtTrendChart from "../components/DebtTrendChart.vue";

const props = withDefaults(
  defineProps<{
    subdomain: string;
    hubPath?: string;
    /** Optional Vue Router path builder for detail links. */
    detailPath?: (hash: string) => string;
    /** Optional Vue Router path builder for compare links (hash as the "to" side). */
    comparePath?: (hash: string) => string;
  }>(),
  {
    hubPath: "/",
  },
);

const headers = [
  { title: "Health", key: "health", sortable: false },
  { title: "Hash", key: "hash", sortable: false },
  { title: "Message", key: "message", sortable: false },
  { title: "Authored", key: "authored_at", sortable: false },
  { title: "Debt", key: "debt", sortable: false },
  { title: "Metrics", key: "summary_metrics", sortable: false },
  { title: "Actions", key: "actions", sortable: false },
];

const {
  data: listData,
  isLoading,
  error: listError,
} = useCommits(props.subdomain, { limit: 200 });

const { data: checkoutData } = useCheckout(props.subdomain);
const checkout = computed(() => checkoutData.value);

const commits = computed(() => listData.value?.commits ?? []);

const {
  scan,
  isScanning,
  error: scanError,
  result: scanResult,
} = useScan(props.subdomain);

const runScan = () => {
  // One commit per click — analysis is CPU-heavy; the API queues it as a
  // background job and the app bar shows its progress.
  scan({ limit: 1 });
};

const shortHash = (hash: string) => hash.slice(0, 10);
const firstLine = (message: string) => message.split("\n")[0] ?? message;

const formatDateTime = (dateTimeString: string): string => {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(dateTimeString));
  } catch {
    return dateTimeString;
  }
};

const detailTo = (hash: string) =>
  props.detailPath?.(hash) ?? `/commits/${hash}`;
const compareTo = (hash: string) =>
  props.comparePath?.(hash) ?? `/compare?to=${hash}`;
</script>
