<template>
  <AsyncPage :loader="asyncLoader" :page-component="AlertsPage" />
</template>

<script setup lang="ts">
/**
 * Alertmanager's alerts: firing now, or the last 7 days (`?view=recent`).
 * Acknowledge one, or resolve by hand one Alertmanager never will (such as from
 * a replaced host).
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { alertsLoaderKey, useAlertsLoader } from "#internal/pages/Alerts.loader.ts";
import { ops_alerts as strings } from "#internal/pages/Alerts.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useAlertsLoader();
provide(alertsLoaderKey, loader);

const asyncLoader = () => ({ alertsQuery: loader.alertsQuery });

const AlertsPage = defineAsyncComponent(() => import("#internal/pages/AlertsPage.vue"));
</script>
