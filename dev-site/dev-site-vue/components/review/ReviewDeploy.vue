<template>
  <div v-if="repo && query.data.value && !query.data.value.problem" class="review-deploy" data-test="deploy">
    <div class="d-flex flex-wrap align-center ga-3">
      <template v-if="!other">
        <v-btn v-if="status !== 'waiting'" size="small" :variant="branch ? 'outlined' : branch === null ? 'flat' : 'tonal'" color="primary" prepend-icon="mdi-rocket-launch-outline" :loading="start.isPending.value || status === 'checking' || status === 'deploying'" @click="check()">
          {{ (status === "failed" || status === "cancelled") && deployment?.branch === (branch ?? null) ? "Try again" : `Deploy${branch ? " without landing" : ""}` }}
        </v-btn>
        <v-btn v-else size="small" color="primary" data-test="deploy-next" @click="sheet.open({ repo })">{{ deployment?.comparison ? "Compare with production" : "See what it would deploy" }}…</v-btn>
        <v-btn v-if="status && ['checking', 'waiting', 'deploying'].includes(status)" size="small" variant="text" :loading="cancel.isPending.value" :disabled="cancelling" data-test="cancel-deploy" @click="cancel.mutate({ repo })">{{ cancelling ? "Cancelling" : "Cancel" }}</v-btn>
      </template>
      <span class="text-body-2">
        <strong v-if="branch === undefined && deployment?.branch">{{ deployment.branch }}: </strong>
        <template v-if="other">{{ other }}</template>
        <template v-else-if="cancelling">It stops as soon as it can. If production is being changed right now, that finishes first.</template>
        <template v-else-if="status === 'checking'">Checking what would change. Nothing is deployed until you say so.</template>
        <template v-else-if="status === 'waiting'">It's waiting for you. Nothing is deployed yet.</template>
        <template v-else-if="status === 'deploying'">Deploying. You can look at other things.</template>
        <template v-else-if="status === 'deployed'"><v-icon icon="mdi-check" color="success" size="18" /> {{ deployment?.plan ? deployed(deployment.plan) : "Production already runs this, so there was nothing to deploy." }}</template>
        <template v-else-if="status === 'cancelled'">Cancelled.</template>
        <template v-else-if="status === 'failed'">It didn't finish. What happened is below.</template>
        <template v-else-if="branch !== undefined">Shows what would change in production first, asking you before it connects.</template>
      </span>
    </div>

    <v-alert v-if="problem" type="warning" variant="tonal" density="compact" class="mt-2">{{ problem }}</v-alert>
    <pre ref="log" v-if="deployment?.log && status !== 'waiting'" class="review-deploy__log">{{ deployment.log.trim() }}</pre>
  </div>
</template>

<script setup lang="ts">
/** Deploys an approved branch, or a repository's main one, and shows how it's going. `DeploySheet` asks before each time it connects to production. */
import { computed, useTemplateRef, watch } from "vue";
import { useCancelDeployment } from "@saflib/dev-site-sdk/requests/deployments/cancel";
import { useDeployments } from "@saflib/dev-site-sdk/requests/deployments/list";
import { useStartDeployment } from "@saflib/dev-site-sdk/requests/deployments/start";
import type { Deployment } from "@saflib/dev-site-spec";
import { useDeploySheet } from "../../sheets.ts";

/** `branch`: null for the main one, left out for whichever is being deployed. `repo`: null for the dev site's own repository, which isn't deployed. */
const props = defineProps<{ subdomain: string; repo: string | null; branch?: string | null }>();

type DeployPlan = NonNullable<Deployment["plan"]>;

const sheet = useDeploySheet();
const query = useDeployments(props.subdomain);
const start = useStartDeployment(props.subdomain);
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
const other = computed(() => {
  if (deployment.value || !latest.value || latest.value.ended_at) return null;
  return `${latest.value.branch ?? "The main branch"} is being deployed. This can be once that's done.`;
});
const check = () => {
  cancel.reset();
  start.mutate({ repo: props.repo!, ...(props.branch ? { branch: props.branch } : {}) }, { onSuccess: () => sheet.open({ repo: props.repo! }) });
};
// Until it has stopped; then the next one starts afresh.
const cancelling = computed(() => cancel.isSuccess.value && (status.value === "checking" || status.value === "waiting" || status.value === "deploying"));
watch(() => latest.value?.ended_at, (ended) => {
  if (ended) cancel.reset();
});
const deployed = ({ deploys, skipped }: DeployPlan) => `Deployed ${new Intl.ListFormat("en").format(deploys.map(({ dir }) => dir))}.${skipped.length ? "" : " Anything else already matched."}`;

/** Follows the log to its end, unless it's been scrolled back in. */
const log = useTemplateRef("log");
let atEnd = true;
watch(() => deployment.value?.log, () => (atEnd = !log.value || log.value.scrollHeight - log.value.scrollTop - log.value.clientHeight < 24), { flush: "pre" });
watch([() => deployment.value?.log, log], () => {
  if (atEnd && log.value) log.value.scrollTop = log.value.scrollHeight;
}, { flush: "post", immediate: true });
const problem = computed(() => (start.error.value ?? cancel.error.value)?.message);
</script>

<style scoped>
.review-deploy {
  flex-basis: 100%;
}
.review-deploy__log {
  margin-top: 8px;
  max-height: 240px;
  overflow: auto;
  font-size: 0.8rem;
  white-space: pre-wrap;
}
</style>
