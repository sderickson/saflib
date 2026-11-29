<template>
  <OpsMetricsPage />
</template>

<script setup lang="ts">
/**
 * PromQL explorer over Prometheus: presets for traffic, availability, latency,
 * database queries and host and process resources, a 1h–7d range, a graph and a
 * table.
 */
import { defineAsyncComponent } from "vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { ops_metrics as strings } from "#internal/pages/OpsMetrics.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

// No data is needed up front: the page queries as the user picks.
const OpsMetricsPage = defineAsyncComponent(() => import("#internal/pages/OpsMetricsPage.vue"));
</script>
