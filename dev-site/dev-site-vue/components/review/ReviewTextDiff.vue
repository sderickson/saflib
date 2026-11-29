<template>
  <pre ref="box" class="review-text-diff" :class="{ 'review-text-diff--compact': compact }"><div
    v-for="(line, i) in lines"
    :key="i"
    class="review-text-diff__line"
    :class="[`review-text-diff__line--${line.kind}`, { 'review-text-diff__line--anchor': i === anchorIndex }]"
  ><span class="review-text-diff__sign" aria-hidden="true">{{ sign(line.kind) }}</span>{{ line.text }}</div></pre>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { focusDiff, lineDiff, type FocusedDiffLine } from "../../review-format.ts";

/** Before/after text as a line diff; pass only `after` (or `before`) to show an addition (removal). */
const props = defineProps<{
  before?: string | null;
  after?: string | null;
  /** Show only the changed passages that mention this (see focusDiff). */
  focus?: string;
  /** Open scrolled to the first changed line that mentions this (else the first mention). */
  anchor?: string;
  /** A fixed, shorter height, for a diff inside an item. */
  compact?: boolean;
}>();
const box = ref<HTMLElement | null>(null);
const anchorIndex = computed(() => {
  const term = props.anchor;
  if (!term) return -1;
  const changed = lines.value.findIndex((l) => l.kind !== "ctx" && l.kind !== "gap" && l.text.includes(term));
  return changed >= 0 ? changed : lines.value.findIndex((l) => l.text.includes(term));
});
onMounted(() => {
  const el = box.value?.children[anchorIndex.value] as HTMLElement | undefined;
  if (box.value && el) box.value.scrollTop = Math.max(0, el.offsetTop - 40);
});
const lines = computed<FocusedDiffLine[]>(() => {
  const all = lineDiff(props.before ?? "", props.after ?? "");
  return props.focus ? focusDiff(all, props.focus) : all;
});
const sign = (k: FocusedDiffLine["kind"]) => (k === "add" ? "+" : k === "del" ? "−" : " ");
</script>

<style scoped>
.review-text-diff {
  position: relative;
  margin: 0;
  padding: 6px 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
  background: rgba(var(--v-theme-on-surface), 0.03);
  border-radius: 6px;
  max-height: 60vh;
  overflow: auto;
}
.review-text-diff__line {
  padding: 0 10px;
}
.review-text-diff__sign {
  display: inline-block;
  width: 1.2em;
  user-select: none;
  color: rgba(var(--v-theme-on-surface), 0.45);
}
.review-text-diff__line--add {
  background: rgba(var(--v-theme-success), 0.12);
}
/* Capped, so a long page doesn't take over the item; it scrolls inside. */
.review-text-diff--compact {
  max-height: 320px;
}
.review-text-diff__line--anchor {
  box-shadow: inset 3px 0 0 rgb(var(--v-theme-primary));
}
.review-text-diff__line--gap {
  color: rgba(var(--v-theme-on-surface), 0.45);
}
.review-text-diff__line--del {
  background: rgba(var(--v-theme-error), 0.1);
}
</style>
