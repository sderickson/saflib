<template>
  <ContentWidth variant="full">
    <h1 class="text-h5 mb-4">{{ t(strings.title) }}</h1>
    <!-- TODO: render the loader's data -->
  </ContentWidth>
</template>

<script setup lang="ts">
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { useReverseT } from "#i18n.ts";
import { use__TargetName__Loader } from "./__TargetName__.loader.ts";
import { __target_name__ as strings } from "./__TargetName__.strings.ts";

const { t } = useReverseT();

// The Async wrapper only renders this page once the loader's queries have loaded.
use__TargetName__Loader();
</script>
