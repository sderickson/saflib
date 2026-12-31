<template>
  <v-alert :color="look.color" variant="tonal" density="compact" rounded="0" class="stage-bar" data-test="job-stage">
    <div class="d-flex flex-wrap align-center ga-3">
      <v-progress-circular v-if="look.kind === 'busy' && !landable" indeterminate size="16" width="2" />
      <ReviewLand v-if="landable" :subdomain="subdomain" :repo="jobRepo(work)" :branch="work.branch"><slot /></ReviewLand>
      <template v-else>
        <span class="stage-bar__next">{{ NEXT[stage.name] }} {{ stage.detail }}</span>
        <v-spacer />
        <v-btn v-if="stage.name === 'review'" :to="reviewLink(work)" size="small" variant="flat" color="primary">Review</v-btn>
        <slot />
      </template>
    </div>
  </v-alert>
</template>

<script setup lang="ts">
/** Where a branch is on its way to production and what's next, with the button for it. The slot is for more buttons. */
import { computed } from "vue";
import type { AgentJobStage } from "@saflib/dev-site-spec";
import { jobRepo, reviewLink, STAGES } from "../agent-jobs.ts";
import ReviewLand from "./review/ReviewLand.vue";

const props = defineProps<{ subdomain: string; work: { target: string; branch: string }; stage: AgentJobStage }>();

/** What each stage asks for, or says is going on. */
const NEXT: Record<AgentJobStage["name"], string> = {
  "setting-up": "Cloning the repository and installing its dependencies.",
  working: "The agent is working.",
  reply: "It's waiting for you.",
  review: "Ready for you to review.",
  land: "Approved.",
  landing: "Landing.",
  "land-failed": "Landing failed.",
  deploy: "Landed, and not in production yet. Deploy it from a terminal; this notices within a minute or so.",
  done: "Nothing left to do here.",
  failed: "It couldn't be set up; what went wrong is below.",
};

const look = computed(() => STAGES[props.stage.name]);
const landable = computed(() => ["land", "landing", "land-failed"].includes(props.stage.name));
</script>

<style scoped>
.stage-bar {
  flex: none;
}
.stage-bar__next,
.stage-bar :deep(.review-land) {
  color: rgb(var(--v-theme-on-surface));
}
</style>
