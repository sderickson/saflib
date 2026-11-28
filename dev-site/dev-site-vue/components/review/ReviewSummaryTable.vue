<template>
  <div class="review-summary">
    <div class="review-summary__tools">
      <v-text-field
        v-model="search"
        density="compact"
        variant="outlined"
        hide-details
        prepend-inner-icon="mdi-magnify"
        placeholder="Filter packages"
        class="review-summary__search"
      />
      <v-switch v-model="interfaceOnly" density="compact" hide-details color="primary" label="Only interface or data model changes" />
    </div>
    <v-data-table
      :headers="headers"
      :items="rows"
      :sort-by="[{ key: 'size', order: 'desc' }]"
      density="compact"
      :items-per-page="-1"
      hide-default-footer
      hover
      class="review-summary__table"
      @click:row="(_e: unknown, { item }: { item: Row }) => emit('select', item.package_name)"
    >
      <template #item.package_name="{ item }">
        <div class="review-summary__pkg">
          <span class="review-summary__name">{{ item.package_name }}</span>
          <ChangeChip v-if="item.change !== 'changed'" :change="item.change" />
          <span class="review-summary__kind">{{ item.kind }}</span>
          <span v-if="item.used_by_base === false" class="review-summary__gaps" title="The template (base) doesn't depend on this package">not used by base</span>
        </div>
      </template>
      <template #item.interface="{ item }"><ReviewCounts :counts="item.counts.interface" /></template>
      <template #item.data_model="{ item }"><ReviewCounts :counts="item.counts.data_model" /></template>
      <template #item.docs="{ item }">
        <ReviewCounts :counts="item.counts.docs" />
        <span v-if="item.doc_findings.length + item.symbol_doc_findings" class="review-summary__gaps" :title="item.doc_findings.join('\n')">
          {{ item.doc_findings.length + item.symbol_doc_findings }} gap{{ item.doc_findings.length + item.symbol_doc_findings === 1 ? "" : "s" }}
        </span>
      </template>
      <template #item.behaviors="{ item }"><ReviewCounts :counts="item.counts.behaviors" /></template>
      <template #item.dependencies="{ item }"><ReviewCounts :counts="item.counts.dependencies" /></template>
      <template #item.internals="{ item }"><ReviewCounts :counts="item.counts.internals" /></template>
      <template #item.size="{ item }">
        <span class="review-summary__lines">
          {{ item.files.changed }} · <span class="text-success">+{{ item.files.added_lines }}</span>
          <span class="text-error">−{{ item.files.removed_lines }}</span>
        </span>
      </template>
      <template #item.violations="{ item }">
        <span v-if="item.violations" class="text-error text-no-wrap" :title="`${item.violations} layer rule break(s) from this package`">
          <v-icon icon="mdi-alert" size="14" /> {{ item.violations }}
        </span>
      </template>
    </v-data-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ChangeChip from "../ChangeChip.vue";
import ReviewCounts from "./ReviewCounts.vue";
import { totalChanges, type ReviewPackage } from "../../review-format.ts";

const props = defineProps<{ packages: ReviewPackage[] }>();
const emit = defineEmits<{ select: [packageName: string] }>();

const search = ref("");
const interfaceOnly = ref(false);

type Row = ReviewPackage & { size: number };
const headers = [
  { title: "Package", key: "package_name", sortable: true },
  { title: "Interface", key: "interface", value: (r: Row) => totalChanges(r.counts.interface), sortable: true },
  { title: "Data model", key: "data_model", value: (r: Row) => totalChanges(r.counts.data_model), sortable: true },
  { title: "Docs", key: "docs", value: (r: Row) => totalChanges(r.counts.docs) + r.doc_findings.length + r.symbol_doc_findings, sortable: true },
  { title: "Tests", key: "behaviors", value: (r: Row) => totalChanges(r.counts.behaviors), sortable: true },
  { title: "Deps", key: "dependencies", value: (r: Row) => totalChanges(r.counts.dependencies), sortable: true },
  { title: "Internals", key: "internals", value: (r: Row) => totalChanges(r.counts.internals), sortable: true },
  { title: "Files · lines", key: "size", sortable: true, align: "end" as const },
  { title: "", key: "violations", sortable: true, width: 48 },
];

const rows = computed<Row[]>(() =>
  props.packages
    .filter((p) => !search.value || p.package_name.toLowerCase().includes(search.value.toLowerCase()))
    .filter((p) => !interfaceOnly.value || totalChanges(p.counts.interface) + totalChanges(p.counts.data_model) > 0)
    .map((p) => ({ ...p, size: p.files.added_lines + p.files.removed_lines })),
);
</script>

<style scoped>
.review-summary__tools {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}
.review-summary__search {
  max-width: 320px;
}
.review-summary__table :deep(tbody tr) {
  cursor: pointer;
}
.review-summary__pkg {
  display: flex;
  align-items: center;
  gap: 8px;
}
.review-summary__name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
}
.review-summary__kind {
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-summary__gaps {
  margin-left: 6px;
  font-size: 0.72rem;
  color: rgb(var(--v-theme-warning));
}
.review-summary__lines {
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
