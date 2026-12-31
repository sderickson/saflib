<template>
  <form class="new-job" @submit.prevent="start">
    <h2 class="text-h6 mb-3">New job</h2>
    <div class="d-flex flex-wrap ga-3 mb-3">
      <v-select
        v-model="target"
        :items="targets"
        item-value="id"
        item-title="name"
        :item-props="(repo) => ({ subtitle: repo.products.map((product) => product.name).join(', ') || undefined })"
        label="Repository"
        density="compact"
        variant="outlined"
        hide-details
        class="new-job__choice"
      />
      <v-select v-model="model" :items="MODELS" label="Model" density="compact" variant="outlined" hide-details class="new-job__choice" />
      <v-select v-model="base" :items="BASES" label="Branch from" density="compact" variant="outlined" hide-details class="new-job__choice" />
      <v-select v-if="stacks.length > 1" v-model="stack" :items="stacks" label="Run the product for it" density="compact" variant="outlined" hide-details class="new-job__choice" />
    </div>
    <v-alert v-if="proposal?.names.length" type="warning" variant="tonal" density="compact" class="mb-3">
      This names {{ proposal.names.join(", ") }}. saflib is public, and so is what its agent writes: take that out before you start it.
    </v-alert>
    <v-textarea v-model="message" label="What should be done?" rows="6" max-rows="20" auto-grow variant="outlined" density="comfortable" hide-details class="mb-3" />
    <div class="d-flex align-start ga-3">
      <p class="text-body-2 text-medium-emphasis">
        The agent gets its own copy of the repository on a new branch, and updates it to the latest saflib before anything else.
        It can read its products' ops data. It can't push or deploy.
      </p>
      <v-spacer />
      <v-btn type="submit" color="primary" :disabled="!message.trim() || !target" :loading="create.isPending.value">Start agent</v-btn>
    </div>
    <template v-if="!proposal">
      <v-divider class="my-4" />
      <div class="d-flex align-start ga-3">
        <p class="text-body-2 text-medium-emphasis">
          Or have an agent read every product's ops data and code, and propose the jobs that would fix what it finds: saflib's own problems once, in saflib. It changes nothing, and you start the jobs you want.
        </p>
        <v-spacer />
        <v-btn variant="tonal" :loading="create.isPending.value" data-test="triage" @click="triage">Triage all products</v-btn>
      </div>
    </template>
    <v-alert v-if="create.error.value" type="error" variant="tonal" density="compact" class="mt-3">{{ create.error.value.message }}</v-alert>
  </form>
</template>

<script setup lang="ts">
/** Hands a piece of work on one repository to an agent. */
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import type { ListedJob } from "../agent-jobs.ts";
import { useCreateAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/create";

type Proposal = NonNullable<ListedJob["proposals"]>[number];

/** `from`: the triage job, and its proposal to fill the form in with. */
const props = defineProps<{ subdomain: string; targets: DevSiteResponseBody["listAgentJobs"][200]["targets"]; initialTarget?: string; from?: { job: string; proposal: Proposal } }>();

const proposal = computed(() => props.from?.proposal);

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

const router = useRouter();
const create = useCreateAgentJob(props.subdomain);
const target = ref(props.from?.proposal.target ?? props.initialTarget ?? null);
const message = ref(props.from?.proposal.message ?? "");
const model = ref(MODELS[0]!.value);
const base = ref<DevSiteRequestBody["createAgentJob"]["base"]>("main");

// It takes memory, so it's only for work that needs looking at.
const stack = ref<string | null>(null);
const stacks = computed(() => [
  { title: "No", value: null },
  ...(props.targets.find(({ id }) => id === target.value)?.stacks ?? []).map((value) => ({ title: `Yes, ${value.replace(/\/dev$/, "")} (about 2 GB)`, value })),
]);
watch(target, () => (stack.value = null));

const opened = { onSuccess: ({ job }: { job: { id: string } }) => router.push(`/jobs/${job.id}`) };
const TRIAGE = "Look at every product's ops data: open issues, firing alerts, failing health checks and scans, dependency advisories, and new warnings in the logs. Propose the jobs that would fix what's behind them.";
const triage = () => create.mutate({ target: "triage", message: message.value.trim() || TRIAGE, model: model.value, base: "main" }, opened);

const start = () => {
  if (!target.value || !message.value.trim() || create.isPending.value) return;
  create.mutate(
    { target: target.value, message: message.value, model: model.value, base: base.value, stack: stack.value, proposal: props.from ? { job: props.from.job, id: props.from.proposal.id } : null },
    opened,
  );
};
</script>

<style scoped>
.new-job {
  max-width: 900px;
}
.new-job__choice {
  flex: 1 1 200px;
}
</style>
