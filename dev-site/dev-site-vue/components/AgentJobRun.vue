<template>
  <section v-if="job.run || stacks.length" class="run" data-test="job-run" aria-label="Running product">
    <div class="d-flex flex-wrap align-center ga-2">
      <template v-if="job.run?.status === 'starting'">
        <v-progress-circular indeterminate size="14" width="2" />
        <span>Starting {{ job.run.stack }}. The first time with a browser takes a few minutes.</span>
      </template>
      <template v-else-if="job.run?.status === 'running'">
        <span>Running at <a :href="job.run.url!" target="_blank" rel="noopener noreferrer">{{ job.run.url }}</a></span>
      </template>
      <template v-else>
        <span v-if="job.run" class="text-error">{{ job.run.stack }} isn't running: {{ job.run.problem }}</span>
        <v-btn
          v-for="stack in stacks"
          :key="stack"
          size="x-small"
          variant="tonal"
          :disabled="job.status !== 'idle'"
          :loading="start.isPending.value"
          @click="start.mutate({ id: job.id, stack })"
        >
          Run {{ stack.replace(/\/dev$/, "") }}
        </v-btn>
        <span v-if="job.status !== 'idle'" class="text-medium-emphasis">once the agent is done</span>
      </template>
      <v-spacer />
      <v-btn v-if="log" size="x-small" variant="text" :aria-expanded="showLog" @click="showLog = !showLog">{{ showLog ? "Hide log" : "Log" }}</v-btn>
      <v-btn v-if="job.run && job.run.status !== 'failed'" size="x-small" variant="text" :loading="stop.isPending.value" @click="stop.mutate({ id: job.id })">Stop product</v-btn>
    </div>
    <pre v-if="showLog && log" class="run__log" tabindex="0">{{ log }}</pre>
    <p v-if="problem" class="text-error mb-0">{{ problem }}</p>
  </section>
</template>

<script setup lang="ts">
/** The product, running from a job's clone for the developer and the agent both. */
import { computed, ref } from "vue";
import type { AgentJob } from "@saflib/dev-site-spec";
import { useAgentJobs } from "@saflib/dev-site-sdk/requests/agent-jobs/list";
import { useRunAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/run";
import { useStopAgentJobRun } from "@saflib/dev-site-sdk/requests/agent-jobs/stop-run";

const props = defineProps<{ subdomain: string; job: AgentJob; log: string }>();

const list = useAgentJobs(props.subdomain);
const start = useRunAgentJob(props.subdomain);
const stop = useStopAgentJobRun(props.subdomain);
const stacks = computed(() => list.data.value?.targets.find(({ id }) => id === props.job.target)?.stacks ?? []);
const problem = computed(() => (start.error.value ?? stop.error.value)?.message);
const showLog = ref(false);
</script>

<style scoped>
.run {
  flex: none;
  padding: 6px 12px;
  font-size: 0.875rem;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.run__log {
  max-height: 260px;
  margin: 6px 0 0;
  overflow: auto;
  font-size: 0.75rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
