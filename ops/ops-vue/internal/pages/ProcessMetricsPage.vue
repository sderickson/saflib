<template>
  <ContentWidth variant="full">
    <AdminPageTitle class="mb-4">{{ t(strings.process_metrics_title) }}</AdminPageTitle>
    <MetricsCard />
  </ContentWidth>
</template>

<script setup lang="ts">
import { useReverseT } from "#i18n.ts";
import AdminPageTitle from "@saflib/vue/components/admin/AdminPageTitle.vue";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import MetricsCard from "./MetricsCard.vue";
import { ops_diagnostics as strings } from "./Diagnostics.strings.ts";

const { t } = useReverseT();
</script>
