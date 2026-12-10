<template>
  <dl class="saf-admin-details" :class="{ 'saf-admin-details--dense': dense, 'saf-admin-details--center': center }">
    <slot />
  </dl>
</template>

<script setup lang="ts">
/**
 * An admin detail list: labels in a muted column sized to the longest, values
 * beside them. Put `<dt>`/`<dd>` pairs in the slot (a `<template v-for>` or
 * `v-if` around a pair is fine); give a `<dd>` its own classes as needed.
 */
defineProps<{
  /** Tighter rows and smaller text, for facts inside a table row or card. */
  dense?: boolean;
  /** Center each row vertically, for values that are controls (a select, a button) rather than text. */
  center?: boolean;
}>();
</script>

<style scoped>
.saf-admin-details {
  display: grid;
  grid-template-columns: max-content 1fr;
  align-items: baseline;
  gap: 8px 16px;
  margin: 0;
  font-size: 0.875rem;
}
.saf-admin-details--dense {
  gap: 4px 16px;
  font-size: 0.8125rem;
}
.saf-admin-details--center {
  align-items: center;
}
.saf-admin-details :slotted(dt) {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.saf-admin-details :slotted(dd) {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
