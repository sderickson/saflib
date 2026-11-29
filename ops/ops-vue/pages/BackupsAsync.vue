<template>
  <AsyncPage :loader="asyncLoader" :page-component="BackupsPage" />
</template>

<script setup lang="ts">
/**
 * Backup runs for every database on a calendar, with each run's checks, size and
 * read-back verification, and the retention policy.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { backupsLoaderKey, useBackupsLoader } from "#internal/pages/Backups.loader.ts";
import { ops_backups as strings } from "#internal/pages/Backups.strings.ts";

useAsyncPageDocumentTitle(strings.page_title);

const loader = useBackupsLoader();
provide(backupsLoaderKey, loader);
const asyncLoader = () => ({ backupsQuery: loader.backupsQuery });

const BackupsPage = defineAsyncComponent(() => import("#internal/pages/BackupsPage.vue"));
</script>
