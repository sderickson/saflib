<template>
  <AsyncPage :loader="asyncLoader" :page-component="DependenciesPage" />
</template>

<script setup lang="ts">
/**
 * Outdated packages (with changelog and release-note links) and known
 * vulnerabilities, including the base image's Debian packages that have a fix.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { dependenciesLoaderKey, useDependenciesLoader } from "#internal/pages/Dependencies.loader.ts";
import { ops_dependencies as strings } from "#internal/pages/Dependencies.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useDependenciesLoader();
provide(dependenciesLoaderKey, loader);

const asyncLoader = () => ({ dependenciesQuery: loader.dependenciesQuery });

const DependenciesPage = defineAsyncComponent(() => import("#internal/pages/DependenciesPage.vue"));
</script>
