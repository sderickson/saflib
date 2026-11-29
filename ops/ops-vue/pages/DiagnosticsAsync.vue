<template>
  <AsyncPage :loader="asyncLoader" :page-component="DiagnosticsPage" :page-props="props" />
</template>

<script setup lang="ts">
/**
 * Self-test for the observability pipeline: probes raise a test error, a failing
 * job and an audit event, then check each arrives where it should, without
 * notifying anyone.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { diagnosticsLoaderKey, useDiagnosticsLoader } from "#internal/pages/Diagnostics.loader.ts";
import { ops_diagnostics as strings } from "#internal/pages/Diagnostics.strings.ts";

const props = defineProps<{
  /** Admin paths for where each probe's signal lands: issues, logs, jobs, audit, alerts, metrics. */
  links?: Partial<Record<string, string>>;
}>();

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useDiagnosticsLoader();
provide(diagnosticsLoaderKey, loader);
const asyncLoader = () => ({ list: loader.list });

const DiagnosticsPage = defineAsyncComponent(() => import("#internal/pages/DiagnosticsPage.vue"));
</script>
