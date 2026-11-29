<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div class="review-md" v-html="html" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Marked } from "marked";

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Raw HTML in the markdown shows as text: narratives mention `<T>`-style code, and nothing here should run. */
const md = new Marked({ renderer: { html: ({ text }) => escapeHtml(text) } });

/** Markdown written by the branch's author. */
const props = defineProps<{ source: string }>();
const html = computed(() => md.parse(props.source ?? "", { async: false }) as string);
</script>

<style scoped>
.review-md {
  font-size: 0.9rem;
  line-height: 1.55;
}
.review-md :deep(p) {
  margin: 0 0 0.6em;
}
.review-md :deep(ul),
.review-md :deep(ol) {
  margin: 0 0 0.6em 1.2em;
  padding: 0;
}
.review-md :deep(code) {
  font-size: 0.82em;
  background: rgba(var(--v-theme-on-surface), 0.06);
  padding: 0 3px;
  border-radius: 3px;
}
.review-md :deep(h3),
.review-md :deep(h4) {
  font-size: 0.95rem;
  margin: 0.8em 0 0.3em;
}
</style>
