<template>
  <AsyncPage :loader="asyncLoader" :page-component="AnalyticsTrendsPage" />
</template>

<script setup lang="ts">
/**
 * Product events over time: a row per event name, a shaded cell per day, over
 * a chosen number of days.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { analyticsTrendsLoaderKey, useAnalyticsTrendsLoader } from "#internal/pages/AnalyticsTrends.loader.ts";
import { ops_analytics as strings } from "#internal/pages/Analytics.strings.ts";

useAsyncPageDocumentTitle(strings.trends_title);

const loader = useAnalyticsTrendsLoader();
provide(analyticsTrendsLoaderKey, loader);
const asyncLoader = () => ({ digest: loader.digest });

const AnalyticsTrendsPage = defineAsyncComponent(() => import("#internal/pages/AnalyticsTrendsPage.vue"));
</script>
