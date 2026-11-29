<template>
  <AnalyticsExplorePage />
</template>

<script setup lang="ts">
/**
 * Read-only SQL over the logs database (product events, request summaries), for
 * questions the other pages don't answer. Never the application database.
 */
import { defineAsyncComponent } from "vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { ops_analytics as strings } from "#internal/pages/Analytics.strings.ts";

useAsyncPageDocumentTitle(strings.explore_title);

const AnalyticsExplorePage = defineAsyncComponent(() => import("#internal/pages/AnalyticsExplorePage.vue"));
</script>
