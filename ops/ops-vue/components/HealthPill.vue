<template>
  <v-chip
    v-if="digest"
    size="small"
    variant="tonal"
    :color="count > 0 ? (bad ? 'error' : 'warning') : 'success'"
    :to="to"
    data-test="health-pill"
  >
    <span class="health-pill__dot" aria-hidden="true" />
    {{ count === 0 ? t(strings.allClear) : t(count === 1 ? strings.needsAttention_one : strings.needsAttention_many, { count }) }}
  </v-chip>
</template>

<script setup lang="ts">
/**
 * The admin top bar's health summary: "All clear" in green, or how many things
 * need attention (yellow; red when any is bad), from the same digest as
 * `OpsOverview`. Put it in the admin layout's app bar so problems show from any
 * page, and point `to` at the page with `OpsOverview` so a click explains it.
 * Renders nothing until the digest loads.
 */
import { useReverseT } from "#i18n.ts";
import { computed } from "vue";
import type { RouteLocationRaw } from "vue-router";
import { useOpsDigest } from "@saflib/ops-sdk/requests/digest/get";
import { health_pill as strings } from "#internal/components/HealthPill.strings.ts";

const { t } = useReverseT();

defineProps<{
  /** Where a click goes: usually the admin home, which shows `OpsOverview`. */
  to?: RouteLocationRaw;
}>();

const query = useOpsDigest();
const digest = computed(() => query.data.value?.digest);
const count = computed(() => digest.value?.summary.attention.length ?? 0);
const bad = computed(() => digest.value?.summary.attention.some((a) => a.tone === "bad") ?? false);
</script>

<style scoped>
.health-pill__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
  background: currentColor;
}
</style>
