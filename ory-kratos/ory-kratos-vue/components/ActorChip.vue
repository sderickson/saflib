<template>
  <span class="actor-chip" data-test="actor-chip" :title="iconOnly ? (title ?? fullLabel) : title" :aria-label="iconOnly ? fullLabel : undefined">
    <span class="actor-chip__icon" aria-hidden="true">
      <v-icon size="12" :icon="icon" />
    </span>
    <span v-if="!iconOnly" class="actor-chip__text">
      {{ kindLabel }}<template v-if="label"> · {{ label }}</template>
    </span>
  </span>
</template>

<script setup lang="ts">
/**
 * Who did something when it wasn't a person: a cron job, an ops token, a
 * webhook, a background job or the system itself. A square icon and a label,
 * sized to sit where a `UserRef` would (actor columns in the audit log, jobs and
 * cron runs), so a machine is never mistaken for a person. Use `iconOnly` in
 * narrow columns.
 */
import { useReverseT } from "#i18n.ts";
import { computed } from "vue";
import { actor_chip as strings } from "#internal/components/ActorChip.strings.ts";

const { t } = useReverseT();

/** The kinds of non-human actor SAF records. */
export type ActorKind = "cron" | "ops-token" | "webhook" | "system" | "job";

const props = defineProps<{
  /** What kind of non-human actor this is. */
  kind: ActorKind;
  /** Which one, e.g. the cron job or token name. */
  label?: string;
  /** Extra detail on hover, e.g. "enabled by …". */
  title?: string;
  /** Just the icon (narrow columns); the label moves to the hover title. */
  iconOnly?: boolean;
}>();

const ICONS: Record<ActorKind, string> = {
  cron: "mdi-clock-outline",
  "ops-token": "mdi-key-variant",
  webhook: "mdi-webhook",
  system: "mdi-cog",
  job: "mdi-robot-outline",
};

const kindLabel = computed(() => t(strings[props.kind]));
const fullLabel = computed(() => (props.label ? `${kindLabel.value} · ${props.label}` : kindLabel.value));
const icon = computed(() => ICONS[props.kind]);
</script>

<style scoped>
/* Same slot as UserRef, but a square icon instead of a round avatar, so a
   cron job is never mistaken for a person. */
.actor-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  vertical-align: middle;
}
.actor-chip__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  border-radius: 5px;
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
}
.actor-chip__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
