<template>
  <v-btn
    :icon="true"
    size="x-small"
    density="comfortable"
    :variant="reviewed ? 'flat' : 'outlined'"
    :color="reviewed ? 'success' : undefined"
    class="review-check"
    :class="{ 'review-check--off': !reviewed }"
    :title="label"
    :aria-label="label"
    :aria-pressed="reviewed"
    :data-test="reviewed ? 'unmark-reviewed' : 'mark-reviewed'"
    @click="emit('click')"
  >
    <v-icon icon="mdi-check" size="16" />
  </v-btn>
</template>

<script setup lang="ts">
/** A "reviewed" toggle: an outlined check when not yet, a filled green one when reviewed. */
defineProps<{ reviewed: boolean; label: string }>();
const emit = defineEmits<{ click: [] }>();
</script>

<style scoped>
.review-check {
  flex: 0 0 auto;
}
.review-check--off {
  background: rgb(var(--v-theme-surface));
  color: rgba(var(--v-theme-on-surface), 0.45);
}
</style>
