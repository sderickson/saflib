<template>
  <AsyncPage :loader="asyncLoader" :page-component="HealthPage" />
</template>

<script setup lang="ts">
import { defineAsyncComponent, provide } from "vue";
import { AsyncPage } from "@saflib/vue/components";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { healthLoaderKey, useHealthLoader } from "#internal/pages/Health.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

useAsyncPageDocumentTitle(strings.health_page_title);

const loader = useHealthLoader();
provide(healthLoaderKey, loader);
const asyncLoader = () => ({ health: loader.health });

const HealthPage = defineAsyncComponent(() => import("#internal/pages/HealthPage.vue"));
</script>
