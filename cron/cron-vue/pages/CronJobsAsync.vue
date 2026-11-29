<template>
  <component
    v-if="updateMutation.isError.value"
    :is="errorComponent"
    :error="updateMutation.error.value"
    class="px-4 mb-4"
  />
  <AsyncPage :loader="asyncLoader" :page-component="CronJobsPage" />
</template>

<script setup lang="ts">
/**
 * The admin cron page: each scheduled job's status and last and next run, with a
 * switch to enable or disable it.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageErrorComponent } from "@saflib/vue/composables/useAsyncPageErrorComponent";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import {
  cronJobsLoaderKey,
  useCronJobsLoader,
} from "#internal/pages/CronJobs.loader.ts";
import { cron_jobs as strings } from "#internal/pages/CronJobs.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useCronJobsLoader();
provide(cronJobsLoaderKey, loader);

const asyncLoader = () => ({ jobsQuery: loader.jobsQuery });
const { updateMutation } = loader;
const errorComponent = useAsyncPageErrorComponent();

const CronJobsPage = defineAsyncComponent(
  () => import("#internal/pages/CronJobsPage.vue"),
);
</script>
