<template>
  <AsyncPage :loader="asyncLoader" :page-component="LogsPage" />
</template>

<script setup lang="ts">
/**
 * Server logs grouped by what produced them (a request, job, cron tick or
 * process); filter to one user or one job.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { logsLoaderKey, useLogsLoader } from "#internal/pages/Logs.loader.ts";
import { ops_logs as strings } from "#internal/pages/Logs.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useLogsLoader();
provide(logsLoaderKey, loader);

const asyncLoader = () => ({ groupsQuery: loader.groupsQuery });

const LogsPage = defineAsyncComponent(() => import("#internal/pages/LogsPage.vue"));
</script>
