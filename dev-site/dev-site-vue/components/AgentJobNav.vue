<template>
  <nav class="jobs-nav" aria-label="Jobs">
    <v-btn to="/jobs" exact prepend-icon="mdi-plus" variant="tonal" block class="mb-2">New job</v-btn>
    <router-link
      v-for="job in work"
      :key="job.id"
      :to="`/jobs/${encodeURIComponent(job.id)}`"
      class="jobs-nav__job"
      :class="[`jobs-nav__job--${STAGES[job.stage.name].kind}`, { 'jobs-nav__job--selected': job.id === selected }]"
      :style="{ '--stage': `var(--v-theme-${STAGES[job.stage.name].color})`, '--on-stage': STAGES[job.stage.name].color === 'warning' ? '0, 0, 0' : '255, 255, 255' }"
      :aria-current="job.id === selected ? 'page' : undefined"
      data-test="job-nav"
    >
      <span class="jobs-nav__repo">
        <span class="jobs-nav__id">{{ job.name }}</span>
        <span v-if="job.corner" class="jobs-nav__memory" :title="job.cornerTitle">{{ job.corner }}</span>
      </span>
      <span class="jobs-nav__title">{{ job.title }}</span>
      <span class="jobs-nav__stage">
        <v-progress-circular v-if="STAGES[job.stage.name].kind === 'busy'" indeterminate size="12" width="2" />
        {{ STAGES[job.stage.name].label }}
      </span>
      <span v-if="['land', 'landing', 'deploying'].includes(job.stage.name) && job.stage.detail" class="jobs-nav__detail">{{ job.stage.detail }}</span>
    </router-link>
    <section v-if="landed.length" class="jobs-nav__deleted" aria-label="Landed branches" data-test="landed-branches">
      <div class="d-flex align-center ga-2">
        <strong>To clean up</strong>
        <v-spacer />
        <v-btn v-if="landed.length > 1" size="x-small" variant="text" :loading="cleaning" @click="cleanUp(landed)">All {{ landed.length }}</v-btn>
      </div>
      <div v-for="branch in landed" :key="branch.id" class="d-flex align-center ga-2" :title="`${branch.title}. ${branch.stage.detail ?? ''}`">
        <span class="jobs-nav__id">{{ branch.target }}: {{ branch.branch }}</span>
        <v-spacer />
        <v-btn size="x-small" variant="text" :aria-label="`Clean up ${branch.branch}`" :disabled="cleaning" @click="cleanUp([branch])">Clean up</v-btn>
      </div>
      <p v-for="problem in problems" :key="problem" class="text-error mb-0">{{ problem }}</p>
    </section>
    <section v-if="deleted.length" class="jobs-nav__deleted" aria-label="Deleted jobs" data-test="deleted-jobs">
      <div v-for="job in deleted" :key="job.id" class="d-flex align-center ga-2" :title="job.title">
        <span class="jobs-nav__id">Deleted {{ job.id }}</span>
        <v-spacer />
        <v-btn size="x-small" variant="text" :aria-label="`Undo deleting ${job.id}`" :loading="restore.isPending.value && restore.variables.value?.id === job.id" @click="undo(job.id)">Undo</v-btn>
      </div>
      <p v-if="restore.error.value" class="text-error mb-0">{{ restore.error.value.message }}</p>
    </section>
  </nav>
</template>

<script setup lang="ts">
/** Every job, then the other branches under review, with what each needs or what it's doing on a colored bar. */
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useDeleteLandedBranch } from "@saflib/dev-site-sdk/requests/agent-jobs/delete-branch";
import { useRestoreAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/restore";
import type { DevSiteResponseBody, ReviewedBranch } from "@saflib/dev-site-spec";
import { STAGES, type ListedJob } from "../agent-jobs.ts";

const props = defineProps<{ jobs: ListedJob[]; branches: ReviewedBranch[]; deleted: DevSiteResponseBody["listAgentJobs"][200]["deleted"]; selected?: string; subdomain: string }>();

const router = useRouter();
const restore = useRestoreAgentJob(props.subdomain);
const undo = (id: string) => restore.mutate({ id }, { onSuccess: () => router.push(`/jobs/${id}`) });

/** Nothing left to do for these but to delete them from the checkout. */
const landed = computed(() => props.branches.filter(({ stage }) => stage.name === "done"));
const remove = useDeleteLandedBranch(props.subdomain);
const cleaning = ref(false);
const problems = ref<string[]>([]);
const cleanUp = async (branches: ReviewedBranch[]) => {
  cleaning.value = true;
  problems.value = [];
  for (const { target, branch, head } of branches) {
    await remove.mutateAsync({ target, branch, head }).catch((error: Error) => problems.value.push(error.message));
  }
  cleaning.value = false;
};

const work = computed(() => [
  ...props.jobs.map((job) => ({ ...job, name: job.id, corner: job.memory_mb === null ? null : `${job.memory_mb} MB`, cornerTitle: "Memory its containers use" })),
  ...props.branches.filter(({ stage }) => stage.name !== "done").map((branch) => ({ ...branch, name: branch.branch, corner: branch.target, cornerTitle: "A branch in your checkout of this repository, with no agent job" })),
]);
</script>

<style scoped>
.jobs-nav__job {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
  overflow: hidden;
  color: inherit;
  text-decoration: none;
  font-size: 0.875rem;
}
.jobs-nav__job:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}
.jobs-nav__job--selected {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 1px rgb(var(--v-theme-primary));
}
.jobs-nav__repo {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px 0;
  font-weight: 500;
}
.jobs-nav__deleted {
  padding: 4px 10px;
  font-size: 0.8125rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.jobs-nav__id {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.jobs-nav__memory {
  flex: none;
  font-size: 0.75rem;
  font-weight: 400;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.jobs-nav__title {
  padding: 0 10px 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
/* Solid when it's waiting for the developer, so that's what stands out. */
.jobs-nav__stage {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  font-size: 0.8125rem;
  font-weight: 500;
  background: rgba(var(--stage), 0.14);
}
.jobs-nav__job--yours .jobs-nav__stage {
  background: rgb(var(--stage));
  color: rgb(var(--on-stage));
}
.jobs-nav__detail {
  padding: 2px 10px 4px;
  font-size: 0.75rem;
  overflow-wrap: anywhere;
  background: rgba(var(--stage), 0.14);
}
</style>
