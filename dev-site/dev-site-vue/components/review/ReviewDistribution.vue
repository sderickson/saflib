<template>
  <div class="review-dist">
    <div class="review-dist__block">
      <h3>New packages</h3>
      <p v-if="!distribution.packages_added.length" class="review-dist__none">None</p>
      <a v-for="p in distribution.packages_added" :key="p" href="#" class="review-dist__pkg" @click.prevent="emit('select', p)">{{ p }}</a>
    </div>
    <div class="review-dist__block">
      <h3>Removed packages</h3>
      <p v-if="!distribution.packages_removed.length" class="review-dist__none">None</p>
      <a v-for="p in distribution.packages_removed" :key="p" href="#" class="review-dist__pkg" @click.prevent="emit('select', p)">{{ p }}</a>
    </div>
    <div class="review-dist__block">
      <h3>Moved between packages</h3>
      <p v-if="!distribution.moves.length" class="review-dist__none">None detected</p>
      <div v-for="m in distribution.moves" :key="m.id" class="review-dist__row">
        <code>{{ m.name }}</code>
        <span class="text-medium-emphasis">{{ m.moved_from }} → {{ m.package_name }}</span>
      </div>
    </div>
    <div class="review-dist__block">
      <h3>Dependency changes</h3>
      <p v-if="!deps.length" class="review-dist__none">None</p>
      <div v-for="d in deps" :key="d.id" class="review-dist__row">
        <span :class="d.change === 'added' ? 'text-success' : 'text-error'">{{ d.change === "added" ? "+" : "−" }}</span>
        <a href="#" @click.prevent="emit('select', d.package_name)">{{ d.package_name }}</a>
        <span class="text-medium-emphasis">→ {{ d.name }}</span>
        <v-icon v-if="d.violation" icon="mdi-alert" color="error" size="14" :title="d.violation" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { BranchReview } from "../../review-format.ts";

const props = defineProps<{ distribution: BranchReview["distribution"] }>();
const emit = defineEmits<{ select: [packageName: string] }>();
/** Layer rule breaks first, then by package. */
const deps = computed(() =>
  [...props.distribution.dependencies].sort(
    (a, b) => Number(!!b.violation) - Number(!!a.violation) || a.package_name.localeCompare(b.package_name),
  ),
);
</script>

<style scoped>
.review-dist {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
.review-dist__block h3 {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin: 0 0 6px;
}
.review-dist__none {
  margin: 0;
  font-size: 0.85rem;
  color: rgba(var(--v-theme-on-surface), 0.4);
}
.review-dist__pkg {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
}
.review-dist__row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  max-height: 2.2em;
}
</style>
