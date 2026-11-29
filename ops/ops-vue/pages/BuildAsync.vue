<template>
  <AsyncPage :loader="asyncLoader" :page-component="BuildPage" :page-props="props" />
</template>

<script setup lang="ts">
/**
 * Deploy history: each release's build, and what changed since the previous one
 * (compare links).
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { buildLoaderKey, useBuildLoader } from "#internal/pages/Build.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";
import type { BuildRepoUrls } from "#types/build-repos.ts";

const props = defineProps<{
  /** Where each repo's commits live, for commit and compare links. */
  repos?: BuildRepoUrls;
}>();

useAsyncPageDocumentTitle(strings.build);

const loader = useBuildLoader();
provide(buildLoaderKey, loader);
const asyncLoader = () => ({ deploysQuery: loader.deploysQuery });

const BuildPage = defineAsyncComponent(() => import("#internal/pages/BuildPage.vue"));
</script>
