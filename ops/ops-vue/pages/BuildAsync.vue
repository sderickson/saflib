<template>
  <AsyncPage :loader="asyncLoader" :page-component="BuildPage" />
</template>

<script setup lang="ts">
import { defineAsyncComponent, provide } from "vue";
import { AsyncPage } from "@saflib/vue/components";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { buildLoaderKey, useBuildLoader } from "#internal/pages/Build.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

useAsyncPageDocumentTitle(strings.build);

const loader = useBuildLoader();
provide(buildLoaderKey, loader);
const asyncLoader = () => ({ deploysQuery: loader.deploysQuery });

const BuildPage = defineAsyncComponent(() => import("#internal/pages/BuildPage.vue"));
</script>
