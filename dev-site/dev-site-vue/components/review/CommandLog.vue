<template>
  <pre v-if="text.trim()" ref="log" class="command-log" tabindex="0">{{ text.trim() }}</pre>
</template>

<script setup lang="ts">
/** What a command has printed so far. Follows it to its end, unless it's been scrolled back in. A full-screen sheet gives it the height that's left. */
import { useTemplateRef, watch } from "vue";

const props = defineProps<{ text: string }>();

const log = useTemplateRef("log");
let atEnd = true;
watch(() => props.text, () => (atEnd = !log.value || log.value.scrollHeight - log.value.scrollTop - log.value.clientHeight < 24), { flush: "pre" });
watch([() => props.text, log], () => {
  if (atEnd && log.value) log.value.scrollTop = log.value.scrollHeight;
}, { flush: "post", immediate: true });
</script>

<style scoped>
.command-log {
  margin-top: 8px;
  max-height: 240px;
  overflow: auto;
  font-size: 0.8rem;
  white-space: pre-wrap;
}
</style>
