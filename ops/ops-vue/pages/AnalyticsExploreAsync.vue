<template>
  <AnalyticsExplorePage />
</template>

<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { ops_analytics as strings } from "#internal/pages/Analytics.strings.ts";

useAsyncPageDocumentTitle(strings.explore_title);

const AnalyticsExplorePage = defineAsyncComponent(() => import("#internal/pages/AnalyticsExplorePage.vue"));
</script>
