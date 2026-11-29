<template>
  <AsyncPage :loader="asyncLoader" :page-component="JobsPage" />
</template>

<script setup lang="ts">
/**
 * The admin background-jobs page: the queue, filterable by status and operation;
 * each job's attempts, who started it and its chain (show or cancel the whole
 * chain); and bulk retry or cancel (cancelling a dead job stops it counting as
 * failed).
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { jobsLoaderKey, useJobsLoader } from "#internal/pages/Jobs.loader.ts";
import { jobs as strings } from "#internal/pages/Jobs.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useJobsLoader();
provide(jobsLoaderKey, loader);

const asyncLoader = () => ({ jobsQuery: loader.jobsQuery });

const JobsPage = defineAsyncComponent(() => import("#internal/pages/JobsPage.vue"));
</script>
