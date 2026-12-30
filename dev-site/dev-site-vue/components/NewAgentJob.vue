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
    <v-textarea v-model="message" label="What should be done?" rows="6" max-rows="20" auto-grow variant="outlined" density="comfortable" hide-details class="mb-3" />
    <div class="d-flex align-start ga-3">
      <p class="text-body-2 text-medium-emphasis">
        The agent gets its own copy of the repository on a new branch, and updates it to the latest saflib before anything else.
        It can read its products' ops data. It can't push or deploy.
      </p>
      <v-spacer />
      <v-btn type="submit" color="primary" :disabled="!message.trim() || !target" :loading="create.isPending.value">Start agent</v-btn>
    </div>
    <v-alert v-if="create.error.value" type="error" variant="tonal" density="compact" class="mt-3">{{ create.error.value.message }}</v-alert>
  </form>
</template>

<script setup lang="ts">
/** Hands a piece of work on one repository to an agent. */
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { useCreateAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/create";

const props = defineProps<{ subdomain: string; targets: DevSiteResponseBody["listAgentJobs"][200]["targets"]; initialTarget?: string }>();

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
const target = ref(props.initialTarget ?? null);
const message = ref("");
const model = ref(MODELS[0]!.value);
const base = ref<DevSiteRequestBody["createAgentJob"]["base"]>("main");

// It takes memory, so it's only for work that needs looking at.
const stack = ref<string | null>(null);
const stacks = computed(() => [
  { title: "No", value: null },
  ...(props.targets.find(({ id }) => id === target.value)?.stacks ?? []).map((value) => ({ title: `Yes, ${value.replace(/\/dev$/, "")} (about 2 GB)`, value })),
]);
watch(target, () => (stack.value = null));

const start = () => {
  if (!target.value || !message.value.trim() || create.isPending.value) return;
  create.mutate(
    { target: target.value, message: message.value, model: model.value, base: base.value, stack: stack.value },
    { onSuccess: ({ job }) => router.push(`/jobs/${job.id}`) },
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
