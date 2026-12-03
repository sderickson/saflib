<template>
  <AsyncPage :loader="use__TargetName__Loader" :page-component="__TargetName__Page" />
</template>

<script setup lang="ts">
/**
 * TODO: what this page shows and who uses it (this comment becomes the page's
 * reference docs). SPAs route to this component.
 */
import { defineAsyncComponent } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { use__TargetName__Loader } from "#internal/pages/__TargetName__.loader.ts";
import { __target_name__ as strings } from "#internal/pages/__TargetName__.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const __TargetName__Page = defineAsyncComponent(() => import("#internal/pages/__TargetName__Page.vue"));
</script>
