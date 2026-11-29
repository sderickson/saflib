<template>
  <AsyncPage
    :loader="asyncLoader"
    :page-component="AuditLogPage"
    :page-props="pageProps"
  />
</template>

<script setup lang="ts">
/**
 * The admin audit log: what people and agents did (changes, sign-ins, ops API
 * calls), newest first, filterable by user and start time, with actors shown as
 * people. With `sealEnabled`, a button seals the current audit database and
 * ships it to the archive bucket.
 */
import { computed, defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { auditLogsLoaderKey, useAuditLogsLoader } from "#internal/pages/audit-log/AuditLog.loader.ts";
import { audit_log as strings } from "#internal/pages/audit-log/AuditLog.strings.ts";

const props = withDefaults(
  defineProps<{
    /** Show the "Seal & ship archive" button (needs the audit seal route on the server). */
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
  sealEnabled: props.sealEnabled,
}));

const AuditLogPage = defineAsyncComponent(() => import("#internal/pages/audit-log/AuditLogPage.vue"));
</script>
