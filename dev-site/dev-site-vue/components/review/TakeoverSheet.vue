<template>
  <v-bottom-sheet :model-value="open" height="100%" max-height="100%" scrollable @update:model-value="emit('close')">
    <v-card v-if="open" height="100%" :data-test="`${name}-sheet`">
      <v-toolbar density="compact" color="transparent">
        <v-toolbar-title class="text-body-1">{{ title }}</v-toolbar-title>
        <v-btn icon="mdi-close" title="Close. It keeps going, and waits for you where it needs to." aria-label="Close" :data-test="`close-${name}`" @click="emit('close')" />
      </v-toolbar>
      <v-divider />
      <v-card-text>
        <div class="takeover-sheet__body">
          <v-alert v-if="problem" type="warning" variant="tonal" density="compact" class="mb-3">{{ problem }}</v-alert>
          <div v-if="confirmText" :data-test="`${name}-step`">
            <slot name="question" />
            <div class="d-flex ga-3 mt-4">
              <v-btn color="primary" variant="flat" :loading="confirming" :data-test="`confirm-${name}`" @click="emit('confirm')">{{ confirmText }}</v-btn>
              <v-btn variant="text" :data-test="`later-${name}`" @click="emit('close')">Not now</v-btn>
              <v-spacer />
              <v-btn variant="text" color="error" :loading="stopping" :data-test="`stop-${name}`" @click="emit('stop')">{{ stopText }}</v-btn>
            </div>
          </div>
          <div v-else class="takeover-sheet__progress"><slot /></div>
        </div>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>

<script setup lang="ts">
/**
 * Takes over the screen to ask before something uses the developer's keys
 * (the `question` slot, when there's `confirmText`), or to show how that's
 * going (the default slot). Closing it cancels nothing; that's its own button.
 */
defineProps<{
  /** What its buttons' test names end with. */
  name: string;
  open: boolean;
  title: string;
  problem: string | null;
  /** The button that goes ahead; null when nothing is being asked. */
  confirmText: string | null;
  stopText: string;
  confirming: boolean;
  stopping: boolean;
}>();
const emit = defineEmits<{ close: []; confirm: []; stop: [] }>();
</script>

<style scoped>
.takeover-sheet__body {
  max-width: 800px;
  height: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}
.takeover-sheet__body > * {
  flex: none;
}
/* What the command prints gets all the height that's left. */
.takeover-sheet__body > .takeover-sheet__progress,
.takeover-sheet__progress > :deep(*) {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.takeover-sheet__progress > :deep(* > *) {
  flex: none;
}
.takeover-sheet__progress :deep(.command-log) {
  flex: 1 1 0;
  min-height: 0;
  max-height: none;
}
.takeover-sheet__body :deep(h1) {
  font-size: 1.5rem;
  margin-bottom: 12px;
}
.takeover-sheet__body :deep(h2) {
  font-size: 1rem;
  margin: 12px 0 4px;
}
.takeover-sheet__body :deep(ul) {
  padding-left: 20px;
  margin-bottom: 12px;
}
</style>
