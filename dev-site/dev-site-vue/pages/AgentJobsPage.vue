<template>
  <v-container fluid>
    <div class="d-flex align-center justify-space-between mb-3">
      <h1 class="text-h5 my-0">Jobs</h1>
      <span v-if="memory" class="text-body-2 text-medium-emphasis">Agents are using {{ memory }} MB of memory</span>
    </div>

    <v-alert v-if="query.error.value" type="error" variant="tonal" class="mb-3">Couldn't load the jobs: {{ query.error.value.message }}</v-alert>
    <v-alert v-else-if="data?.problem" type="info" variant="tonal" class="mb-3">{{ data.problem }}</v-alert>
    <v-progress-linear v-if="query.isLoading.value" indeterminate aria-label="Loading jobs" />

    <v-card v-if="data && !data.problem" variant="outlined" class="mb-4">
      <form class="pa-4" @submit.prevent="start">
        <v-textarea
          v-model="message"
          label="What should be done?"
          rows="3"
          max-rows="16"
          auto-grow
          variant="outlined"
          density="comfortable"
          hide-details
          class="mb-3"
        />
        <fieldset class="targets mb-3">
          <legend class="text-body-2 mb-1">Start an agent on each of</legend>
          <v-checkbox v-for="target in data.targets" :key="target.id" v-model="targets" :value="target.id" :label="target.name" density="compact" hide-details />
        </fieldset>
        <div class="d-flex flex-wrap align-center ga-3">
          <v-select v-model="base" :items="BASES" label="Branch from" density="compact" variant="outlined" hide-details class="choice" />
          <v-select v-model="model" :items="MODELS" label="Model" density="compact" variant="outlined" hide-details class="choice" />
          <v-spacer />
          <v-btn type="submit" color="primary" :disabled="!message.trim() || !targets.length" :loading="starting">
            {{ targets.length > 1 ? `Start ${targets.length} agents` : "Start agent" }}
          </v-btn>
        </div>
        <v-alert v-if="failures.length" type="error" variant="tonal" density="compact" class="mt-3">
          <div v-for="failure in failures" :key="failure">{{ failure }}</div>
        </v-alert>
      </form>
    </v-card>

    <section v-if="versions.length" class="mb-4" aria-labelledby="saflib-versions">
      <h2 id="saflib-versions" class="text-subtitle-1 mb-1">saflib in each product</h2>
      <v-table density="compact" data-test="saflib-versions">
        <thead>
          <tr>
            <th scope="col">On its main branch</th>
            <th scope="col">Behind</th>
            <th scope="col">Date</th>
            <th scope="col">Commit</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ id, name, saflib } in versions" :key="id">
            <td>{{ id === "saflib" ? "Latest" : name }}</td>
            <td>{{ id === "saflib" ? "" : saflib.behind ? `${saflib.behind} commit${saflib.behind === 1 ? "" : "s"}` : "Up to date" }}</td>
            <td class="text-no-wrap">{{ new Date(saflib.date).toLocaleDateString() }}</td>
            <td>
              <code>{{ saflib.commit.slice(0, 9) }}</code> {{ saflib.subject }}
            </td>
          </tr>
        </tbody>
      </v-table>
    </section>

    <div v-if="data?.jobs.length" class="jobs">
      <AgentJobPanel v-for="job in data.jobs" :key="`${job.id} ${job.created_at}`" :subdomain="subdomain" :listed="job" />
    </div>
    <p v-else-if="data && !data.problem" class="text-body-2 text-medium-emphasis">
      No jobs yet. Each agent gets its own copy of the repository on a new branch. It can read that product's ops data, and
      can't push or deploy; its commits show up on that branch in your checkout.
    </p>
  </v-container>
</template>

<script setup lang="ts">
/** Hand work to agents, one per repository, and follow them side by side. */
import { computed, ref } from "vue";
import type { DevSiteRequestBody } from "@saflib/dev-site-spec";
import { useCreateAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/create";
import { useAgentJobs } from "@saflib/dev-site-sdk/requests/agent-jobs/list";
import AgentJobPanel from "../components/AgentJobPanel.vue";

const props = defineProps<{ subdomain: string; initialTarget?: string }>();

const MODELS = [
  { title: "Opus 5.6", value: "claude-opus-5-6" },
  { title: "Sonnet 5.6", value: "claude-sonnet-5-6" },
  { title: "Haiku 5.5", value: "claude-haiku-5-5" },
  { title: "Fable 5.2", value: "claude-fable-5-2" },
];
const BASES = [
  { title: "The main branch", value: "main" },
  { title: "What's checked out", value: "current" },
];

const query = useAgentJobs(props.subdomain);
const create = useCreateAgentJob(props.subdomain);
const data = computed(() => query.data.value);
const versions = computed(() => (data.value?.targets ?? []).flatMap(({ id, name, saflib }) => (saflib ? [{ id, name, saflib }] : [])));
const memory = computed(() => data.value?.jobs.reduce((sum, job) => sum + (job.memory_mb ?? 0), 0));

const message = ref("");
const targets = ref<string[]>(props.initialTarget ? [props.initialTarget] : []);
const base = ref<DevSiteRequestBody["createAgentJob"]["base"]>("main");
const model = ref(MODELS[0]!.value);
const starting = ref(false);
const failures = ref<string[]>([]);

async function start() {
  if (starting.value) return;
  starting.value = true;
  failures.value = [];
  const failed: string[] = [];
  for (const target of targets.value) {
    try {
      await create.mutateAsync({ target, message: message.value, model: model.value, base: base.value });
    } catch (error) {
      failed.push(target);
      failures.value.push(`${target}: ${(error as Error).message}`);
    }
  }
  // What's left is what to try again.
  targets.value = failed;
  if (!failed.length) message.value = "";
  starting.value = false;
}
</script>

<style scoped>
.targets {
  border: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 16px;
}
.targets legend {
  float: left;
  width: 100%;
}
.choice {
  flex: 0 1 220px;
}
.jobs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
  gap: 16px;
}
</style>
