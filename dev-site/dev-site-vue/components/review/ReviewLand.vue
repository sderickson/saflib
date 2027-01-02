<template>
  <div v-if="query.data.value && !query.data.value.problem" class="review-land" data-test="land">
    <div class="d-flex flex-wrap align-center ga-3">
      <v-btn
        v-if="landing?.status !== 'landed' && !landing?.step"
        size="small"
        color="primary"
        prepend-icon="mdi-source-merge"
        :disabled="!reviewed"
        :loading="start.isPending.value || landing?.status === 'running'"
        @click="land()"
      >
        {{ landing?.status === "failed" || landing?.status === "cancelled" ? "Try again" : `Land${base ? ` into ${base}` : ""}` }}
      </v-btn>
      <v-btn v-if="landing?.step" size="small" color="primary" variant="flat" data-test="land-next" @click="sheet.open({ repo, branch })">{{ { push: "Push the branch", merge: `Merge into ${landing.step.base}` }[landing.step.action] }}…</v-btn>
      <v-btn v-if="landing?.status === 'running'" size="small" variant="text" :loading="cancel.isPending.value" :disabled="cancelling" data-test="cancel-landing" @click="cancel.mutate({ branch, ...(repo ? { repo } : {}) })">
        {{ cancelling ? "Cancelling" : "Cancel" }}
      </v-btn>
      <slot v-if="landing?.status === 'failed'" :landing="landing" />
      <span class="text-body-2">
        <template v-if="landing?.status === 'running' && cancelling">It stops after the step it's on. If it's already merging, it lands.</template>
        <template v-else-if="landing?.step">It's waiting for you. You'll see what it does first.</template>
        <template v-else-if="landing?.status === 'running'">Landing. CI takes a few minutes; you can look at other things, and it asks you before it merges.</template>
        <template v-else-if="landing?.status === 'landed'">
          <v-icon icon="mdi-source-merge" color="success" size="18" /> Landed{{ base ? ` in ${base}` : "" }}.
        </template>
        <template v-else-if="landing?.status === 'cancelled'">Cancelled, with nothing merged. Its pull request stays open for the next try.</template>
        <template v-else-if="landing">It didn't finish. What happened is below.</template>
        <template v-else>Pushes the branch, opens its PR, and merges it once CI passes, asking you before each. Your checkout stays as it is.</template>
      </span>
      <a v-if="pullRequest" :href="pullRequest" target="_blank" rel="noopener">Pull request</a>
    </div>
    <v-alert v-if="start.error.value ?? cancel.error.value" type="warning" variant="tonal" density="compact" class="mt-2">{{ (start.error.value ?? cancel.error.value)?.message }}</v-alert>
    <CommandLog v-if="landing" :text="landing.log" />
  </div>
</template>

<script setup lang="ts">
/** Lands a branch from the Review page, as it was reviewed, and shows how that's going. */
import { computed, watch } from "vue";
import { useCancelLanding } from "@saflib/dev-site-sdk/requests/landings/cancel";
import { useLandings } from "@saflib/dev-site-sdk/requests/landings/list";
import { useStartLanding } from "@saflib/dev-site-sdk/requests/landings/start";
import { useLandSheet } from "../../sheets.ts";
import CommandLog from "./CommandLog.vue";

/** `commit`: the head the reviewer has seen, null while there's more to see; left out to try again with the one that was being landed. */
const props = defineProps<{ subdomain: string; repo: string | null; branch: string; base?: string; commit?: string | null }>();

const query = useLandings(props.subdomain);
const cancel = useCancelLanding(props.subdomain);
const start = useStartLanding(props.subdomain);
const landing = computed(() => query.data.value?.landings.find((l) => l.repo === props.repo && l.branch === props.branch) ?? null);
// Until it stops, or lands; then the next try starts afresh.
const cancelling = computed(() => cancel.isSuccess.value && landing.value?.status === "running");
watch(() => landing.value?.status, (status) => {
  if (status !== "running") cancel.reset();
});
const sheet = useLandSheet();
const reviewed = computed(() => (props.commit === undefined ? landing.value?.commit : props.commit));
const land = () => start.mutate({ branch: props.branch, commit: reviewed.value!, ...(props.repo ? { repo: props.repo } : {}) }, { onSuccess: () => sheet.open(props) });
const pullRequest = computed(() => /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/.exec(landing.value?.log ?? "")?.[0] ?? null);
</script>

<style scoped>
.review-land {
  flex-basis: 100%;
}
</style>
