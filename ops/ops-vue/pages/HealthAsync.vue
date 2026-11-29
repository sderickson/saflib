<template>
  <AsyncPage :loader="asyncLoader" :page-component="HealthPage" />
</template>

<script setup lang="ts">
/**
 * Every registered health check's latest result, rechecked on demand.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { healthLoaderKey, useHealthLoader } from "#internal/pages/Health.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

useAsyncPageDocumentTitle(strings.health_page_title);

const loader = useHealthLoader();
provide(healthLoaderKey, loader);
const asyncLoader = () => ({ health: loader.health });

const HealthPage = defineAsyncComponent(() => import("#internal/pages/HealthPage.vue"));
</script>
