<template>
  <slot />
</template>

<script setup lang="ts">
/**
 * Shows the ops pages inside it for another product's API, mounted on this
 * page's origin at `basePath`. For a site that covers several products. It
 * keeps its own query cache, so give it a `key` per product. With
 * `readOnly`, the pages leave out what would change something, and anything
 * that needs the product's users API.
 */
import { onUnmounted, provide } from "vue";
import { VUE_QUERY_CLIENT } from "@tanstack/vue-query";
import { provideOpsApi } from "@saflib/ops-sdk/lib/ops-api";
import { createTanstackQueryClient } from "@saflib/sdk";

const props = defineProps<{ basePath: string; readOnly?: boolean }>();

provideOpsApi({ basePath: props.basePath, readOnly: props.readOnly });

const queryClient = createTanstackQueryClient();
queryClient.mount();
provide(VUE_QUERY_CLIENT, queryClient);
onUnmounted(() => {
  queryClient.unmount();
  queryClient.clear();
});
</script>
