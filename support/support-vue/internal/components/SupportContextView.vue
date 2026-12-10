<template>
  <div class="support-context-view">
    <template v-for="section in sections" :key="section.key">
      <div class="text-overline text-medium-emphasis">{{ t(section.heading) }}</div>
      <div v-if="!section.rows.length" class="text-body-2 text-medium-emphasis mb-3">{{ t(strings.empty) }}</div>
      <dl v-else class="support-context-grid mb-3">
        <template v-for="row in section.rows" :key="row.key">
          <dt>{{ row.label }}</dt>
          <dd :data-test="`context-${section.key}-${row.key}`">
            <pre v-if="row.json" class="text-caption">{{ row.value }}</pre>
            <span v-else>{{ row.value }}</span>
          </dd>
        </template>
      </dl>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * A ticket's context as labelled rows: the values sent, nested ones as
 * JSON, except the route, shown as its path.
 */
import { computed } from "vue";
import { useReverseT } from "#i18n.ts";
import { support_context_view as strings } from "./SupportContextView.strings.ts";

const props = defineProps<{
  /** The context, as collected or as stored with a ticket. */
  context: { defaults: Record<string, unknown>; product: Record<string, unknown> };
}>();

const { t } = useReverseT();
const labels = strings.labels as Record<string, string>;

const rowsOf = (values: Record<string, unknown>, labelled: boolean) =>
  Object.entries(values).map(([key, value]) => {
    const path = isRoute(value) ? value.fullPath : null;
    if (path !== null) return { key, label: labelled && labels[key] ? t(labels[key]) : key, value: path, json: false };
    const json = value !== null && typeof value === "object";
    return {
      key,
      label: labelled && labels[key] ? t(labels[key]) : key,
      value: json ? JSON.stringify(value, null, 2) : String(value),
      json,
    };
  });

function isRoute(value: unknown): value is { fullPath: string } {
  return value !== null && typeof value === "object" && typeof (value as { fullPath?: unknown }).fullPath === "string";
}

const sections = computed(() => [
  { key: "defaults", heading: strings.defaults_heading, rows: rowsOf(props.context.defaults, true) },
  { key: "product", heading: strings.product_heading, rows: rowsOf(props.context.product, false) },
]);
</script>

<style scoped>
.support-context-grid {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 6px 16px;
  margin: 0;
  font-size: 0.875rem;
}
.support-context-grid dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.support-context-grid dd {
  margin: 0;
  min-width: 0;
  word-break: break-word;
}
.support-context-grid pre {
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}
</style>
