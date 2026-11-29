<template>
  <v-snackbar-queue
    location="top"
    closable
    v-model="errors"
    color="error"
    :timeout="5000"
  >
    <template #actions="{ item, props }">
      <v-btn
        v-if="snackbarAction(item)"
        variant="text"
        :href="snackbarAction(item)!.href"
        target="_blank"
        rel="noopener noreferrer"
        @click.stop
      >
        {{ snackbarAction(item)!.label }}
      </v-btn>
      <v-btn variant="text" @click="props.onClick">Dismiss</v-btn>
    </template>
  </v-snackbar-queue>
  <v-snackbar-queue
    location="top"
    v-model="warnings"
    color="warning"
    prepend-icon="$warning"
    :timeout="-1"
    closable
  ></v-snackbar-queue>
  <v-snackbar-queue
    location="top"
    v-model="info"
    color="white"
    prepend-icon="$success"
    :timeout="5000"
    closable
  ></v-snackbar-queue>
</template>

<script setup lang="ts">
import { errors } from "@saflib/vue/lib/snackbar";
import { info } from "@saflib/vue/lib/snackbar";
import { warnings } from "@saflib/vue/lib/snackbar";
import type { ErrorSnackbarAction } from "@saflib/vue/lib/snackbar";
import type { ErrorSnackbarQueueItem } from "@saflib/vue/lib/snackbar";

function snackbarAction(
  item: ErrorSnackbarQueueItem,
): ErrorSnackbarAction | undefined {
  return typeof item === "string" ? undefined : item.action;
}
</script>
