<template>
  <ContentWidth variant="full">
    <div class="d-flex align-center flex-wrap ga-2 mb-4">
      <span class="text-body-2 text-medium-emphasis">{{ t(strings.range) }}</span>
      <v-chip-group v-model="days" mandatory selected-class="text-primary" data-test="trends-range">
        <v-chip v-for="d in [7, 30, 90]" :key="d" :value="d" size="small" variant="outlined">{{ d }}d</v-chip>
      </v-chip-group>
      <v-spacer />
      <div class="d-flex align-center ga-1 text-caption text-medium-emphasis" :title="t(strings.shade_hint)">
        {{ t(strings.less) }}
        <span v-for="level in levels" :key="level" :class="['trends-cell', `trends-cell--${level}`]" />
        {{ t(strings.more) }}
      </div>
    </div>
    <AdminPanel>
      <v-progress-linear v-if="query.isPending.value" indeterminate />
      <v-alert v-else-if="query.error.value" type="error" variant="tonal" density="compact" class="ma-4">
        {{ t(strings.trends_error, { message: query.error.value.message }) }}
      </v-alert>
      <p v-else-if="!rows.length" class="saf-admin-empty pa-4 ma-0">{{ t(strings.no_events) }}</p>
      <div v-else class="trends-scroll pa-4">
        <div
          class="trends-grid"
          :style="gridStyle"
          data-test="trends-grid"
          @mouseover="onHover"
          @mouseleave="hovered = null"
        >
          <span class="trends-head">{{ t(strings.event_col) }}</span>
          <span v-for="(day, i) in dayList" :key="`h${i}`" class="trends-date">
            {{ isLabelledDay(day, i, days) ? dayLabel(day) : "" }}
          </span>
          <span class="trends-head text-end">{{ t(strings.total_col) }}</span>

          <template v-for="row in rows" :key="row.event">
            <code class="trends-event" :title="row.event" data-test="trends-row">{{ row.event }}</code>
            <span
              v-for="(count, i) in row.counts"
              :key="i"
              :class="['trends-cell', `trends-cell--${trendLevel(count, rowMax(row))}`]"
              :aria-label="t(strings.cell_title, { event: row.event, date: dayLabel(dayList[i]!), count: count.toLocaleString() })"
              data-trends-cell
            />
            <span class="trends-total">{{ compactNumber(row.total) }}</span>
          </template>
        </div>
        <v-tooltip
          :model-value="hovered !== null"
          :target="hovered?.el"
          location="top"
          :open-on-hover="false"
          data-test="trends-tooltip"
        >
          {{ hovered?.label }}
        </v-tooltip>
      </div>
    </AdminPanel>
  </ContentWidth>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import { computed, ref } from "vue";
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { useOpsLogsQuery } from "@saflib/ops-sdk/requests/logs/query";
import { compactNumber } from "#internal/components/compact-number.ts";
import {
  TREND_LEVELS,
  isLabelledDay,
  parseTrendRows,
  trendLevel,
  trendsDays,
  trendsGridSql,
  trendsRangeStart,
  type TrendRow,
} from "./analytics-trends-grid.ts";
import { ops_analytics as strings } from "./Analytics.strings.ts";

const { t } = useReverseT();

const days = ref(30);
const start = computed(() => trendsRangeStart(new Date(), days.value));
const dayList = computed(() => trendsDays(start.value, days.value));
const query = useOpsLogsQuery(computed(() => trendsGridSql(start.value)));
const rows = computed(() => {
  const data = query.data.value;
  return data ? parseTrendRows(data.columns, data.rows as unknown[][], days.value) : [];
});

// One tooltip for the whole grid, moved to whichever cell the pointer is on
// (a tooltip per cell would be thousands of components at 90 days).
const hovered = ref<{ el: Element; label: string } | null>(null);
function onHover(event: MouseEvent) {
  const cell = (event.target as Element | null)?.closest("[data-trends-cell]");
  hovered.value = cell ? { el: cell, label: cell.getAttribute("aria-label") ?? "" } : null;
}

const levels = Array.from({ length: TREND_LEVELS + 1 }, (_, i) => i);
const rowMax = (row: TrendRow) => Math.max(...row.counts);
const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const dayLabel = (day: Date) => dayFormat.format(day);

// Cells share the width, capped so a short range doesn't stretch them into
// bars; a week's cells stay wide enough for every day's label.
const gridStyle = computed(() => {
  const cell = days.value <= 7 ? 60 : 34;
  return {
    gridTemplateColumns: `minmax(8rem, 16rem) repeat(${days.value}, minmax(6px, 1fr)) 4rem`,
    maxWidth: `calc(20rem + ${days.value * cell}px)`,
  };
});
</script>

<style scoped>
.trends-scroll {
  overflow-x: auto;
}
.trends-grid {
  display: grid;
  column-gap: 2px;
  row-gap: 3px;
  align-items: center;
  min-width: max-content;
}
.trends-head,
.trends-date {
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  padding-bottom: 4px;
}
.trends-date {
  white-space: nowrap;
  overflow: visible;
  width: 0;
}
.trends-event {
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 12px;
  background: none;
}
.trends-total {
  font-size: 0.8rem;
  text-align: end;
  font-variant-numeric: tabular-nums;
}
.trends-cell {
  display: inline-block;
  min-width: 6px;
  height: 14px;
  border-radius: 2px;
}
.trends-cell--0 {
  background: rgba(var(--v-theme-on-surface), 0.07);
}
.trends-cell--1 {
  background: rgba(var(--v-theme-primary), 0.3);
}
.trends-cell--2 {
  background: rgba(var(--v-theme-primary), 0.5);
}
.trends-cell--3 {
  background: rgba(var(--v-theme-primary), 0.75);
}
.trends-cell--4 {
  background: rgb(var(--v-theme-primary));
}
.d-flex > .trends-cell {
  width: 12px;
  height: 12px;
}
</style>
