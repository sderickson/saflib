<template>
  <AsyncPage
    :loader="useLastMockEmailPageLoader"
    :page-component="LastMockEmailPage"
  />
</template>

<script setup lang="ts">
/**
 * The last email the mock email backend captured, in full: for checking a flow's
 * email by hand in development or an e2e test.
 */
import { defineAsyncComponent } from "vue";
import { useLastMockEmailPageLoader } from "#internal/pages/last-mock-email-page/LastMockEmailPage.loader.ts";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
const LastMockEmailPage = defineAsyncComponent(
  () => import("#internal/pages/last-mock-email-page/LastMockEmailPage.vue"),
);
</script>
