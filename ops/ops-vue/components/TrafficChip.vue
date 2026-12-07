<template>
  <v-tooltip v-if="label" location="bottom" :text="tooltip">
    <template #activator="{ props: tooltipProps }">
      <v-chip v-bind="tooltipProps" size="small" variant="tonal" data-test="traffic-chip">{{ label }}</v-chip>
    </template>
  </v-tooltip>
</template>

<script setup lang="ts">
/**
 * A small traffic gauge for the admin top bar: user-facing requests per minute
 * over the last hour (from Prometheus), or this process's total since it
 * started when Prometheus isn't configured. A tooltip says which. Pairs with
 * `HealthPill`; hide it on narrow screens (`class="d-none d-md-flex"`).
 */
import { useReverseT } from "#i18n.ts";
import { computed } from "vue";
import { useOpsDigest } from "@saflib/ops-sdk/requests/digest/get";
import { compactNumber } from "#internal/components/compact-number.ts";
import { traffic_chip as strings } from "#internal/components/TrafficChip.strings.ts";

const { t } = useReverseT();

const query = useOpsDigest();
const digest = computed(() => query.data.value?.digest);

/** Requests per minute over the last hour from Prometheus; else since start. */
const perMinute = computed(() => {
  const series = digest.value?.activity?.requests_by_hour;
  const last = series?.[series.length - 1];
  return last ? Math.round(last.requests / 60) : null;
});

const label = computed(() => {
  const d = digest.value;
  if (!d) return "";
  if (d.metrics && !d.metrics.error && perMinute.value !== null) return t(strings.perMinute, { count: compactNumber(perMinute.value) });
  return t(strings.sinceStart, { count: compactNumber(d.process.requests_total) });
});

const tooltip = computed(() =>
  digest.value?.metrics && !digest.value.metrics.error
    ? t(strings.perMinuteTooltip)
    : t(strings.sinceStartTooltip, { count: digest.value?.process.requests_total.toLocaleString() ?? "0" }),
);
</script>
