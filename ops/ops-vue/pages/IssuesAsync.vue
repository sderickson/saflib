<template>
  <AsyncPage :loader="asyncLoader" :page-component="IssuesPage" />
</template>

<script setup lang="ts">
/**
 * Reported errors grouped into issues: open, resolved or ignored. Expand one for
 * its occurrences; resolve, ignore or reopen one or many.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { issuesLoaderKey, useIssuesLoader } from "#internal/pages/Issues.loader.ts";
import { ops_issues as strings } from "#internal/pages/Issues.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useIssuesLoader();
provide(issuesLoaderKey, loader);

const asyncLoader = () => ({ issuesQuery: loader.issuesQuery });

const IssuesPage = defineAsyncComponent(() => import("#internal/pages/IssuesPage.vue"));
</script>
