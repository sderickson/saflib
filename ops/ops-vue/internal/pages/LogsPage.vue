<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-1">{{ t(strings.title) }}</AdminPageTitle>

    <AdminToolbar :label="t(strings.title)" :active-filters="activeFilterCount">
      <v-text-field
        v-model="draft.q"
        :placeholder="t(strings.searchLabel)"
        prepend-inner-icon="mdi-magnify"
        clearable
        data-test="logs-q"
      />
      <template #actions>
        <v-btn-toggle v-model="view" mandatory density="compact" variant="text" :aria-label="t(strings.view_label)">
          <v-btn value="request" icon="mdi-format-list-group" size="small" :title="t(strings.by_request)" :aria-label="t(strings.by_request)" data-test="logs-view-request" />
          <v-btn value="chrono" icon="mdi-sort-clock-descending" size="small" :title="t(strings.chronological)" :aria-label="t(strings.chronological)" data-test="logs-view-chrono" />
        </v-btn-toggle>
        <v-btn
          icon="mdi-access-point"
          size="small"
          variant="text"
          :color="live ? 'success' : undefined"
          :title="live ? t(strings.live_on) : t(strings.live_off)"
          :aria-label="t(strings.live)"
          :aria-pressed="live"
          data-test="logs-live"
          @click="live = !live"
        />
        <v-btn
          icon="mdi-refresh"
          variant="text"
          size="small"
          :title="t(strings.refresh)"
          :aria-label="t(strings.refresh)"
          :loading="activeQuery.isFetching.value && !live"
          @click="activeQuery.refetch()"
        />
      </template>
      <template #filters>
        <v-select v-model="level" :items="levelOptions" :label="t(strings.levelLabel)" />
        <UserPicker v-if="!readOnly" :model-value="draft.user || null" :label="t(strings.userLabel)" @update:model-value="(id) => (draft.user = id ?? '')" />
        <v-text-field v-model="draft.id" :label="t(strings.idLabel)" clearable data-test="logs-id" />
      </template>
    </AdminToolbar>

    <v-card>

      <v-alert v-if="activeQuery.error.value" type="error" variant="tonal" class="ma-3">
        {{ activeQuery.error.value.message }}
      </v-alert>

      <v-table v-if="view === 'request'" density="compact" class="logs-table" data-test="logs-groups">
        <!-- No header on phones: it only widened the narrow columns. -->
        <thead class="saf-admin-hide-xs">
          <tr>
            <th aria-hidden="true" class="saf-admin-hide-xs" />
            <th>{{ t(strings.columns.time) }}</th>
            <th>{{ t(strings.columns.who) }}</th>
            <th>{{ t(strings.columns.status) }}</th>
            <th>{{ t(strings.columns.group) }}</th>
            <th class="saf-admin-hide-xs">{{ t(strings.columns.duration) }}</th>
          </tr>
        </thead>
        <tbody>
          <LogGroupRow
            v-for="g in groups"
            :key="g.context_id ?? `line-${g.line_id}`"
            :group="g"
            :live="live"
          />
        </tbody>
      </v-table>

      <v-table v-else density="compact" class="logs-table" data-test="logs-chrono">
        <thead>
          <tr>
            <th aria-hidden="true" class="logs-bar-col" />
            <th>{{ t(strings.columns.time) }}</th>
            <th>{{ t(strings.columns.level) }}</th>
            <th class="saf-admin-hide-xs">{{ t(strings.columns.id) }}</th>
            <th class="saf-admin-hide-xs">{{ t(strings.columns.operation) }}</th>
            <th class="logs-message-col">{{ t(strings.columns.message) }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in lines" :key="line.id" :class="`logs-line--${line.level}`" data-test="log-line">
            <td class="logs-bar-col">
              <span
                v-if="line.context_id"
                class="logs-bar"
                :style="{ background: idColor(line.context_id) }"
                aria-hidden="true"
              />
            </td>
            <td class="logs-mono text-medium-emphasis text-no-wrap">
              <span class="saf-admin-hide-xs">{{ formatTime(line.ts) }}</span>
              <span class="saf-admin-only-xs">{{ formatClock(line.ts) }}</span>
            </td>
            <td>
              <span class="logs-level" :class="`text-${levelColor(line.level) ?? 'medium-emphasis'}`">{{ line.level }}</span>
            </td>
            <td class="text-no-wrap saf-admin-hide-xs">
              <ShortId v-if="line.context_id" :id="line.context_id" :prefix="contextPrefix(line.context_kind)" />
              <span v-else class="text-medium-emphasis">—</span>
            </td>
            <td class="logs-mono text-medium-emphasis text-no-wrap saf-admin-hide-xs">{{ line.operation_name ?? "" }}</td>
            <td class="logs-mono logs-message">
              <!-- Untrusted text: plain interpolation only (escaped), never v-html. -->
              {{ line.untrusted.message }}
              <v-chip v-if="line.redactions > 0" size="x-small" color="warning" class="ms-1">
                {{ line.redactions }} {{ t(strings.redacted) }}
              </v-chip>
              <LogLineFields :fields="line.untrusted.fields" />
            </td>
          </tr>
        </tbody>
      </v-table>

      <p v-if="isEmpty" class="text-body-2 text-medium-emphasis pa-4 mb-0">{{ t(strings.empty) }}</p>
      <div v-if="activeQuery.hasNextPage.value" class="pa-3">
        <v-btn
          variant="text"
          :loading="activeQuery.isFetchingNextPage.value"
          data-test="logs-more"
          @click="activeQuery.fetchNextPage()"
        >
          {{ t(strings.loadMore) }}
        </v-btn>
      </div>
    </v-card>
    <p v-if="view === 'chrono'" class="text-caption text-medium-emphasis mt-2">{{ t(strings.chrono_hint) }}</p>
  </ContentWidth>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import { useOpsReadOnly } from "@saflib/ops-sdk/lib/ops-api";
import { computed, reactive, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import UserPicker from "@saflib/ory-kratos-vue/components/UserPicker.vue";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import AdminToolbar from "@saflib/vue/components/admin/AdminToolbar.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import ShortId from "@saflib/vue/components/ShortId.vue";
import { idColor } from "@saflib/vue/lib/id-color";
import { useLogsPageLoader } from "./Logs.loader.ts";
import { ops_logs as strings } from "./Logs.strings.ts";
import LogGroupRow from "./LogGroupRow.vue";
import LogLineFields from "./LogLineFields.vue";
import { contextPrefix, formatTime, levelColor, formatClock } from "./log-format.ts";
import type { AdminLogFilters } from "@saflib/ops-sdk/requests/logs/list";

const { t } = useReverseT();
const readOnly = useOpsReadOnly();

const route = useRoute();
const router = useRouter();
const param = (name: string) => {
  const raw = route?.query[name];
  return typeof raw === "string" ? raw : "";
};

const { filters, live, logsQuery, groupsQuery } = useLogsPageLoader();

// The URL is the source of truth for filters, so views and searches can be
// linked to (e.g. a user's server logs from the Users page).
const view = computed({
  get: () => (param("view") === "chrono" ? "chrono" : "request"),
  set: (v) => setParams({ view: v === "chrono" ? "chrono" : undefined }),
});
const LEVELS = ["error", "warn", "info"] as const;
const level = computed({
  get: () => (LEVELS as readonly string[]).includes(param("level")) ? param("level") : "any",
  set: (v) => setParams({ level: v === "any" ? undefined : v }),
});
const levelOptions = [
  { title: t(strings.anyLevel), value: "any" },
  { title: t(strings.warnUp), value: "warn" },
  { title: t(strings.errorsOnly), value: "error" },
];

// Filters behind the toolbar's filter button (search stays in the row).
const activeFilterCount = computed(
  () => (level.value !== "any" ? 1 : 0) + (param("user") ? 1 : 0) + (param("id") ? 1 : 0),
);

// Text fields update the URL after a pause.
const draft = reactive({ q: param("q"), user: param("user"), id: param("id") });
let debounce: ReturnType<typeof setTimeout> | undefined;
watch(
  () => ({ ...draft }),
  (d) => {
    clearTimeout(debounce);
    debounce = setTimeout(
      () => setParams({ q: d.q?.trim() || undefined, user: d.user?.trim() || undefined, id: d.id?.trim() || undefined }),
      300,
    );
  },
);

function setParams(next: Record<string, string | undefined>) {
  router?.replace({ query: { ...route.query, ...next } });
}

watch(
  () => [param("q"), param("level"), param("user"), param("id")],
  () => {
    const f: AdminLogFilters = {
      q: param("q") || undefined,
      level: (LEVELS as readonly string[]).includes(param("level"))
        ? (param("level") as AdminLogFilters["level"])
        : undefined,
      user_id: param("user") || undefined,
      context_id: param("id") || undefined,
    };
    filters.value = f;
  },
  { immediate: true },
);

const groups = computed(() => groupsQuery.data.value?.pages.flatMap((p) => p.groups) ?? []);
const lines = computed(() => logsQuery.data.value?.pages.flatMap((p) => p.logs) ?? []);
const activeQuery = computed(() => (view.value === "request" ? groupsQuery : logsQuery));
const isEmpty = computed(
  () =>
    activeQuery.value.isSuccess.value &&
    (view.value === "request" ? groups.value.length === 0 : lines.value.length === 0),
);
</script>

<style scoped>
.logs-toolbar {
  height: auto !important;
}
.logs-toolbar :deep(.v-toolbar__content) {
  height: auto !important;
}
.logs-toolbar__search {
  flex: 1 1 220px;
  min-width: 180px;
}
.logs-toolbar__level {
  flex: 0 0 160px;
}
.logs-toolbar__id {
  flex: 0 1 170px;
  min-width: 130px;
}
.logs-table :deep(td) {
  height: auto !important;
  padding-top: 4px !important;
  padding-bottom: 4px !important;
  vertical-align: top;
}
.logs-bar-col {
  width: 6px;
  padding: 0 !important;
}
.logs-bar {
  display: block;
  width: 4px;
  min-height: 20px;
  height: 100%;
  border-radius: 2px;
}
.logs-message-col {
  min-width: 360px;
}
.logs-message {
  white-space: pre-wrap;
  word-break: break-word;
}
.logs-level {
  font-size: 0.6875rem;
  font-weight: 600;
}
.logs-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8125rem;
}
.logs-line--error {
  background: rgba(var(--v-theme-error), 0.04);
}
.logs-line--warn {
  background: rgba(var(--v-theme-warning), 0.05);
}
</style>
