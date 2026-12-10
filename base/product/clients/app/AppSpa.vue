<script setup lang="ts">
import { DynamicBaseLayout } from "@saflib/base-clients-common/components";
</script>

<template>
  <DynamicBaseLayout require-auth show-support>
    <router-view />
  </DynamicBaseLayout>
</template>
