<template>
  <component
    v-if="mutationError"
    :is="errorComponent"
    :error="mutationError"
    class="px-4 mb-4"
  />
  <AsyncPage :loader="asyncLoader" :page-component="OpsTokensPage" />
</template>

<script setup lang="ts">
/**
 * Ops API tokens (machine credentials for agents): create one with scopes and an
 * expiry, list active or all, and revoke.
 */
import { computed, defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageErrorComponent } from "@saflib/vue/composables/useAsyncPageErrorComponent";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { opsTokensLoaderKey, useOpsTokensLoader } from "#internal/pages/OpsTokens.loader.ts";
import { ops_tokens as strings } from "#internal/pages/OpsTokens.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useOpsTokensLoader();
provide(opsTokensLoaderKey, loader);

const asyncLoader = () => ({ tokensQuery: loader.tokensQuery });
const mutationError = computed(
  () => loader.createMutation.error.value ?? loader.revokeMutation.error.value,
);
const errorComponent = useAsyncPageErrorComponent();

const OpsTokensPage = defineAsyncComponent(() => import("#internal/pages/OpsTokensPage.vue"));
</script>
