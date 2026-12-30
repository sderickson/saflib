<template>
  <section class="proposals" aria-label="Proposed jobs">
    <v-expansion-panels variant="accordion" multiple>
      <v-expansion-panel v-for="proposal in proposals" :key="proposal.id" data-test="proposal">
        <v-expansion-panel-title class="py-2">
          <span class="proposals__target">{{ proposal.target ?? "For you" }}</span>
          <span class="proposals__title">{{ proposal.title }}</span>
          <v-chip v-if="proposal.job" size="x-small" class="mr-2">Started: {{ proposal.job }}</v-chip>
          <v-chip v-if="proposal.names.length" size="x-small" color="warning" class="mr-2">Names a product</v-chip>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <ul v-if="proposal.items.length" class="proposals__items">
            <li v-for="item in proposal.items" :key="item">{{ item }}</li>
          </ul>
          <p class="proposals__message">{{ proposal.message }}</p>
          <v-btn v-if="proposal.target" size="small" variant="tonal" color="primary" :to="{ path: '/jobs', query: { from: job.id, proposal: proposal.id } }">
            {{ proposal.job ? "Start another" : "Edit and start" }}
          </v-btn>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
    <p v-if="saflibFirst" class="text-caption text-medium-emphasis px-3 py-1 mb-0">Land saflib's job before starting the others: each starts on the latest saflib.</p>
  </section>
</template>

<script setup lang="ts">
/** The jobs a triage job proposes. Opening one fills in the New job form; nothing starts until that's sent. */
import { computed } from "vue";
import type { ListedJob } from "../agent-jobs.ts";

const props = defineProps<{ job: Pick<ListedJob, "id" | "proposals"> }>();

const proposals = computed(() => props.job.proposals ?? []);
const saflibFirst = computed(() => proposals.value.some(({ target }) => target === "saflib") && proposals.value.some(({ target }) => target && target !== "saflib"));
</script>

<style scoped>
.proposals {
  max-height: 50%;
  overflow-y: auto;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.proposals__target {
  flex: none;
  min-width: 90px;
  margin-right: 12px;
  font-weight: 500;
}
.proposals__title {
  flex: 1;
  line-height: 1.4;
}
.proposals__items {
  margin-bottom: 8px;
  padding-left: 20px;
  font-size: 0.8125rem;
}
.proposals__message {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 0.875rem;
}
</style>
