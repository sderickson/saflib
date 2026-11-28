<template>
  <AsyncPage :loader="asyncLoader" :page-component="DiagnosticsPage" />
</template>

<script setup lang="ts">
import { defineAsyncComponent, provide } from "vue";
import { AsyncPage } from "@saflib/vue/components";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { diagnosticsLoaderKey, useDiagnosticsLoader } from "#internal/pages/Diagnostics.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useDiagnosticsLoader();
provide(diagnosticsLoaderKey, loader);
const asyncLoader = () => ({ list: loader.list });

const DiagnosticsPage = defineAsyncComponent(() => import("#internal/pages/DiagnosticsPage.vue"));
</script>
