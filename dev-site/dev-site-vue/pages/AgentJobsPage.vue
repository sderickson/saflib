<template>
  <div class="jobs-page">
    <aside class="jobs-page__side">
      <AgentJobNav :jobs="jobs" :branches="branches" :deleted="data?.deleted ?? []" :selected="selected" :subdomain="subdomain" />
    </aside>
    <main class="jobs-page__main">
      <v-alert v-if="query.error.value" type="error" variant="tonal" class="mb-3">Couldn't load the jobs: {{ query.error.value.message }}</v-alert>
      <v-alert v-else-if="data?.problem" type="info" variant="tonal" class="mb-3">{{ data.problem }}</v-alert>
      <v-progress-linear v-if="query.isLoading.value" indeterminate aria-label="Loading jobs" />
      <template v-if="data && !data.problem">
        <AgentJobPanel v-if="job" :key="`${job.id} ${job.created_at}`" :subdomain="subdomain" :listed="job" />
        <ReviewedBranchPanel v-else-if="branch" :key="branch.id" :subdomain="subdomain" :branch="branch" @hide="hide(branch)" />
        <p v-else-if="selected" class="text-body-2">{{ query.isFetching.value ? "Loading…" : `There's nothing here called ${selected}.` }}</p>
        <NewAgentJob v-else :key="from?.proposal.id" :subdomain="subdomain" :targets="data.targets" :initial-target="initialTarget" :from="from" />
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
/** Hand work to agents and follow it to production: every job and branch under review beside the one that's open, or a new one. */
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import { useAgentJobs } from "@saflib/dev-site-sdk/requests/agent-jobs/list";
import AgentJobNav from "../components/AgentJobNav.vue";
import AgentJobPanel from "../components/AgentJobPanel.vue";
import ReviewedBranchPanel from "../components/ReviewedBranchPanel.vue";
import { useHiddenBranches } from "../hidden-branches.ts";
import NewAgentJob from "../components/NewAgentJob.vue";

const props = defineProps<{ subdomain: string; selected?: string; initialTarget?: string; proposed?: { job: string; id: string } }>();

const query = useAgentJobs(props.subdomain);
const data = computed(() => query.data.value);
const jobs = computed(() => data.value?.jobs ?? []);
const job = computed(() => jobs.value.find(({ id }) => id === props.selected));

/** The proposal a new job is to be started from. */
const from = computed(() => {
  const listed = jobs.value.find(({ id }) => id === props.proposed?.job);
  const proposal = listed?.proposals?.find(({ id }) => id === props.proposed!.id);
  return listed && proposal && { job: listed.id, proposal };
});

const { isHidden, hide } = useHiddenBranches();
const branches = computed(() => (data.value?.branches ?? []).filter((listed) => !isHidden(listed)));
const branch = computed(() => branches.value.find(({ id }) => id === props.selected));

// The open job was deleted, here or somewhere else, or the open branch hidden or done. With a problem, there's no telling.
const router = useRouter();
watch(() => job.value ?? branch.value, (now, before) => {
  if (!now && before?.id === props.selected && data.value && !data.value.problem) void router.replace("/jobs");
});
</script>

<style scoped>
.jobs-page {
  display: flex;
  height: 100%;
}
.jobs-page__side {
  flex: 0 0 280px;
  overflow-y: auto;
  padding: 12px;
  border-right: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.jobs-page__main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 12px 16px;
}
@media (max-width: 800px) {
  .jobs-page {
    flex-direction: column;
  }
  .jobs-page__side {
    flex: 0 1 auto;
    max-height: 35%;
    border-right: 0;
    border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
  .jobs-page__main {
    flex: 1;
    min-height: 0;
  }
}
</style>
