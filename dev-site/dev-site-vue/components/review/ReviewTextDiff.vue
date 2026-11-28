<template>
  <pre class="review-text-diff"><div
    v-for="(line, i) in lines"
    :key="i"
    class="review-text-diff__line"
    :class="`review-text-diff__line--${line.kind}`"
  ><span class="review-text-diff__sign" aria-hidden="true">{{ sign(line.kind) }}</span>{{ line.text }}</div></pre>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { focusDiff, lineDiff, type FocusedDiffLine } from "../../review-format.ts";

/** Before/after text as a line diff; pass only `after` (or `before`) to show an addition (removal). */
const props = defineProps<{
  before?: string | null;
  after?: string | null;
  /** Show only the changed passages that mention this (see focusDiff). */
  focus?: string;
}>();
const lines = computed<FocusedDiffLine[]>(() => {
  const all = lineDiff(props.before ?? "", props.after ?? "");
  return props.focus ? focusDiff(all, props.focus) : all;
});
const sign = (k: FocusedDiffLine["kind"]) => (k === "add" ? "+" : k === "del" ? "−" : " ");
</script>

<style scoped>
.review-text-diff {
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
.review-text-diff__line--gap {
  color: rgba(var(--v-theme-on-surface), 0.45);
}
.review-text-diff__line--del {
  background: rgba(var(--v-theme-error), 0.1);
}
</style>
