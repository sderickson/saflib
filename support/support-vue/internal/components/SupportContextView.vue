<template>
  <div class="support-context-view">
    <template v-for="section in sections" :key="section.key">
      <div class="text-subtitle-2 mt-2">{{ t(section.heading) }}</div>
      <div v-if="!section.rows.length" class="text-body-2 text-medium-emphasis">{{ t(strings.empty) }}</div>
      <v-table v-else density="compact" class="mb-2">
        <tbody>
          <tr v-for="row in section.rows" :key="row.key" :data-test="`context-${section.key}-${row.key}`">
            <th class="text-no-wrap align-top py-1" style="width: 30%">{{ row.label }}</th>
            <td class="py-1">
              <pre v-if="row.json" class="text-caption" style="white-space: pre-wrap; word-break: break-word">{{ row.value }}</pre>
              <span v-else class="text-body-2" style="word-break: break-word">{{ row.value }}</span>
            </td>
          </tr>
        </tbody>
      </v-table>
    </template>
  </div>
</template>

<script setup lang="ts">
/** A ticket's context as labelled rows: the exact values sent, nested ones as JSON. */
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
    const json = value !== null && typeof value === "object";
    return {
      key,
      label: labelled && labels[key] ? t(labels[key]) : key,
      value: json ? JSON.stringify(value, null, 2) : String(value),
      json,
    };
  });

const sections = computed(() => [
  { key: "defaults", heading: strings.defaults_heading, rows: rowsOf(props.context.defaults, true) },
  { key: "product", heading: strings.product_heading, rows: rowsOf(props.context.product, false) },
]);
</script>
