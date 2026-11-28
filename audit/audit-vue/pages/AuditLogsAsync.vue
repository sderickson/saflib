<template>
  <AsyncPage
    :loader="asyncLoader"
    :page-component="AuditLogPage"
    :page-props="pageProps"
  />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, provide } from "vue";
import { AsyncPage } from "@saflib/vue/components";
import { useAsyncPageDocumentTitle } from "@saflib/vue";
import { auditLogsLoaderKey, useAuditLogsLoader } from "#internal/pages/audit-log/AuditLog.loader.ts";
import { audit_log as strings } from "#internal/pages/audit-log/AuditLog.strings.ts";

const props = withDefaults(
  defineProps<{
    description?: string;
    sealEnabled?: boolean;
  }>(),
  {
    sealEnabled: false,
  },
);

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useAuditLogsLoader();
provide(auditLogsLoaderKey, loader);

const asyncLoader = () => ({ auditLogsQuery: loader.auditLogsQuery });

const pageProps = computed(() => ({
  description: props.description,
  sealEnabled: props.sealEnabled,
}));

const AuditLogPage = defineAsyncComponent(() => import("#internal/pages/audit-log/AuditLogPage.vue"));
</script>
