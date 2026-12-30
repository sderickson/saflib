<template>
  <OpsOverview :links="tileLinks(product)" />
</template>

<script setup lang="ts">
/** A product's ops overview, as its admin's home page shows it. */
import OpsOverview from "@saflib/ops-vue/components/OpsOverview.vue";
import { tileLinks } from "../ops-table.ts";

defineProps<{ product: string }>();
</script>
