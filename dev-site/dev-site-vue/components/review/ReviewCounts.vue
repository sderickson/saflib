<template>
  <span v-if="total" class="review-counts" :title="title">
    <span v-if="counts.added" class="review-counts__n review-counts__n--added">+{{ counts.added }}</span>
    <span v-if="counts.changed" class="review-counts__n review-counts__n--changed">~{{ counts.changed }}</span>
    <span v-if="counts.moved" class="review-counts__n review-counts__n--moved">↔{{ counts.moved }}</span>
    <span v-if="counts.removed" class="review-counts__n review-counts__n--removed">−{{ counts.removed }}</span>
  </span>
  <span v-else class="review-counts review-counts--empty">—</span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { totalChanges, type ReviewChangeCounts } from "../../review-format.ts";

const props = defineProps<{ counts: ReviewChangeCounts }>();
const total = computed(() => totalChanges(props.counts));
const title = computed(() => {
  const c = props.counts;
  return [
    c.added && `${c.added} added`,
    c.changed && `${c.changed} changed`,
    c.moved && `${c.moved} moved`,
    c.removed && `${c.removed} removed`,
  ]
    .filter(Boolean)
    .join(", ");
});
</script>

<style scoped>
.review-counts {
  display: inline-flex;
  gap: 6px;
  font-variant-numeric: tabular-nums;
  font-size: 0.8125rem;
}
.review-counts--empty {
  color: rgba(var(--v-theme-on-surface), 0.3);
}
.review-counts__n--added {
  color: rgb(var(--v-theme-success));
}
.review-counts__n--changed {
  color: rgb(var(--v-theme-warning));
}
.review-counts__n--moved {
  color: rgb(var(--v-theme-info));
}
.review-counts__n--removed {
  color: rgb(var(--v-theme-error));
}
</style>
