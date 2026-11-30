<template>
  <AsyncPage :loader="asyncLoader" :page-component="SecurityScansPage" />
</template>

<script setup lang="ts">
/**
 * The latest report of each security scan (Trivy, nmap, testssl, ZAP, the
 * canary): status, counts by severity and staleness, with each scan's
 * findings and history on expand. Mount it as its own admin page ("Scans"),
 * linked from the Overview's `security-scans` row.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { securityScansLoaderKey, useSecurityScansLoader } from "#internal/pages/SecurityScans.loader.ts";
import { ops_security_scans as strings } from "#internal/pages/SecurityScans.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useSecurityScansLoader();
provide(securityScansLoaderKey, loader);

const asyncLoader = () => ({ scansQuery: loader.scansQuery });

const SecurityScansPage = defineAsyncComponent(() => import("#internal/pages/SecurityScansPage.vue"));
</script>
