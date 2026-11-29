<template>
  <ProcessMetricsPage />
</template>

<script setup lang="ts">
/**
 * This process's own metrics, as its `/metrics` registry has them (counters,
 * gauges and histogram buckets), available without Prometheus.
 */
import { defineAsyncComponent } from "vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

useAsyncPageDocumentTitle(strings.process_metrics_title);

const ProcessMetricsPage = defineAsyncComponent(() => import("#internal/pages/ProcessMetricsPage.vue"));
</script>
