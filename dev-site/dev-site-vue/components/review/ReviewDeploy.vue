<template>
  <div v-if="repo && query.data.value && !query.data.value.problem" class="review-deploy" data-test="deploy">
    <div class="d-flex flex-wrap align-center ga-3">
      <template v-if="!other">
        <v-btn v-if="status !== 'waiting'" size="small" :variant="branch ? 'outlined' : 'flat'" color="primary" prepend-icon="mdi-rocket-launch-outline" :loading="start.isPending.value || status === 'checking' || status === 'deploying'" @click="check()">
          {{ status === "failed" || status === "cancelled" ? "Try again" : `Deploy${branch ? " without landing" : ""}` }}
        </v-btn>
        <v-btn v-if="status === 'checking' || status === 'deploying'" size="small" variant="text" :loading="cancel.isPending.value" :disabled="cancelling" data-test="cancel-deploy" @click="cancel.mutate({ repo })">{{ cancelling ? "Cancelling" : "Cancel" }}</v-btn>
      </template>
      <span class="text-body-2">
        <template v-if="other">{{ other }}</template>
        <template v-else-if="cancelling">It stops as soon as it can. If production is being changed right now, that finishes first.</template>
        <template v-else-if="status === 'checking'">Comparing with production. Nothing is deployed until you say so.</template>
        <template v-else-if="status === 'waiting'">Nothing is deployed yet. This is what would be:</template>
        <template v-else-if="status === 'deploying'">Deploying. You can leave this page.</template>
        <template v-else-if="status === 'deployed'"><v-icon icon="mdi-check" color="success" size="18" /> {{ deployment?.plan ? "Deployed." : "Production already runs this, so there was nothing to deploy." }}</template>
        <template v-else-if="status === 'cancelled'">Cancelled.</template>
        <template v-else-if="status === 'failed'">It didn't finish. What happened is below.</template>
        <template v-else>Shows what would change in production first.</template>
      </span>
    </div>

    <div v-if="!other && status === 'waiting' && plan" class="review-deploy__plan" data-test="deploy-plan">
      <ul>
        <li v-for="item in plan.deploys" :key="item.dir">
          <strong>{{ item.dir }}</strong>: {{ item.changes.join(", ") }}<span v-if="item.from" class="text-medium-emphasis"> (now at {{ item.from.slice(0, 9) }})</span>
        </li>
      </ul>
      <p v-if="plan.skipped.length">Left out, as it has never been deployed: {{ plan.skipped.join(", ") }}.</p>
      <v-alert v-for="warning in plan.warnings" :key="warning" type="warning" variant="tonal" density="compact" class="mb-2">{{ warning }}</v-alert>
      <v-btn size="small" color="primary" :loading="confirm.isPending.value" data-test="confirm-deploy" @click="confirm.mutate({ repo, commit: plan.commit })">Deploy {{ plan.commit.slice(0, 9) }} to production</v-btn>
      <v-btn size="small" variant="text" :loading="cancel.isPending.value" @click="cancel.mutate({ repo })">Cancel</v-btn>
    </div>

    <v-alert v-if="problem" type="warning" variant="tonal" density="compact" class="mt-2">{{ problem }}</v-alert>
    <pre v-if="deployment?.log && status !== 'waiting'" class="review-deploy__log">{{ deployment.log.trim() }}</pre>
  </div>
</template>

<script setup lang="ts">
/** Deploys an approved branch, or a repository's main one: checks what would change, asks, and shows how it's going. */
import { computed, onMounted, watch } from "vue";
import { useCancelDeployment } from "@saflib/dev-site-sdk/requests/deployments/cancel";
import { useConfirmDeployment } from "@saflib/dev-site-sdk/requests/deployments/confirm";
import { useDeployments } from "@saflib/dev-site-sdk/requests/deployments/list";
import { useStartDeployment } from "@saflib/dev-site-sdk/requests/deployments/start";

/** `branch`: null for the main one, left out for whichever is being deployed. `autostart`: as if its button had been pressed. `repo`: null for the dev site's own repository, which isn't deployed. */
const props = defineProps<{ subdomain: string; repo: string | null; branch?: string | null; autostart?: boolean }>();

const query = useDeployments(props.subdomain);
const start = useStartDeployment(props.subdomain);
const confirm = useConfirmDeployment(props.subdomain);
const cancel = useCancelDeployment(props.subdomain);

const RECENT_MS = 10 * 60_000;

/** The repository's latest, which may be of another branch. */
const latest = computed(() => query.data.value?.deployments.find(({ repo }) => repo === props.repo) ?? null);
const deployment = computed(() => {
  if (props.branch !== undefined && latest.value?.branch !== props.branch) return null;
  // How it went is about what there was to deploy then. One that failed stays, to be looked into.
  const old = latest.value?.ended_at && Date.now() - Date.parse(latest.value.ended_at) > RECENT_MS;
  return old && latest.value?.status !== "failed" ? null : latest.value;
});
const status = computed(() => deployment.value?.status ?? null);
const plan = computed(() => deployment.value?.plan ?? null);
const other = computed(() => {
  if (deployment.value || !latest.value || latest.value.ended_at) return null;
  return `${latest.value.branch ?? "The main branch"} is being deployed. This can be once that's done.`;
});
const check = () => {
  confirm.reset();
  cancel.reset();
  start.mutate({ repo: props.repo!, ...(props.branch ? { branch: props.branch } : {}) });
};
// Until it has stopped; then the next one starts afresh.
const cancelling = computed(() => cancel.isSuccess.value && (status.value === "checking" || status.value === "deploying"));
watch(() => latest.value?.ended_at, (ended) => {
  if (ended) cancel.reset();
});
onMounted(() => {
  if (props.autostart) check();
});
const problem = computed(() => (start.error.value ?? confirm.error.value ?? cancel.error.value)?.message);
</script>

<style scoped>
.review-deploy {
  flex-basis: 100%;
}
.review-deploy__plan {
  margin-top: 8px;
  font-size: 0.875rem;
}
.review-deploy__plan ul {
  margin: 0 0 8px;
  padding-left: 20px;
}
.review-deploy__log {
  margin-top: 8px;
  max-height: 240px;
  overflow: auto;
  font-size: 0.8rem;
  white-space: pre-wrap;
}
</style>
