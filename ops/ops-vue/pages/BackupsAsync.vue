<template>
  <AsyncPage :loader="asyncLoader" :page-component="BackupsPage" />
</template>

<script setup lang="ts">
import { defineAsyncComponent, provide } from "vue";
import { AsyncPage } from "@saflib/vue/components";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { backupsLoaderKey, useBackupsLoader } from "./Backups.loader.ts";
import { ops_backups as strings } from "./Backups.strings.ts";

useAsyncPageDocumentTitle(strings.page_title);

const loader = useBackupsLoader();
provide(backupsLoaderKey, loader);
const asyncLoader = () => ({ backupsQuery: loader.backupsQuery });

const BackupsPage = defineAsyncComponent(() => import("./BackupsPage.vue"));
</script>
