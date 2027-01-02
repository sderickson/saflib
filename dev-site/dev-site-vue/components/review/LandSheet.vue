<template>
  <TakeoverSheet
    name="land"
    :open="Boolean(landing)"
    :title="`Landing ${landing?.branch}${landing?.repo ? ` in ${landing.repo.slice(1)}` : ''}`"
    :problem="problem"
    :confirm-text="step && { 'sign-in': 'Get the token', push: 'Push', merge: `Merge into ${step.base}` }[step.action]"
    stop-text="Stop this landing"
    :confirming="confirm.isPending.value"
    :stopping="cancel.isPending.value"
    @close="landing && sheet.close(landing)"
    @confirm="goAhead(step!)"
    @stop="cancel.mutate(target)"
  >
    <template v-if="step" #question>
      <h1>{{ TITLES[step.action] }}{{ step.action === "merge" ? ` into ${step.base}` : "" }}</h1>
      <p v-if="step.action === 'sign-in'">
        Gets the GitHub token that opens the pull request in <strong>{{ step.repository }}</strong> and reads its CI, and signs out of 1Password again. Nothing is pushed yet.
      </p>
      <p v-else-if="step.action === 'push'">
        Puts <code>{{ step.branch }}</code> on GitHub in <strong>{{ step.repository }}</strong>, for its pull request and CI. <code>{{ step.base }}</code> doesn't change yet.
      </p>
      <p v-else>
        Changes <code>{{ step.base }}</code> of <strong>{{ step.repository }}</strong>: merges <code>{{ step.branch }}</code> and deletes that branch on GitHub.
        <a v-if="step.pull_request" :href="step.pull_request" target="_blank" rel="noopener">Pull request</a>
      </p>
      <template v-if="step.commits.length">
        <h2>{{ step.commits.length === 1 ? "The commit" : `The ${step.commits.length} commits` }}</h2>
        <ul data-test="land-commits">
          <li v-for="commit in step.commits" :key="commit.hash"><code>{{ commit.hash.slice(0, 9) }}</code> {{ commit.subject }}</li>
        </ul>
      </template>
      <template v-if="step.action === 'merge'">
        <p v-if="step.checks.length" data-test="land-checks"><v-icon icon="mdi-check" color="success" size="18" /> Passed in CI at {{ step.commit.slice(0, 9) }}: {{ step.checks.join(", ") }}</p>
        <v-alert v-else type="warning" variant="tonal" density="compact" data-test="land-checks">CI didn't check this.</v-alert>
      </template>
      <p class="mt-3">When you press the button, {{ step.action === "sign-in" ? "1Password asks to let this read from your account." : "your SSH agent (1Password, say) asks to use your GitHub key." }} Answer within a minute, or it gives up.</p>
    </template>
    <ReviewLand v-if="landing" :subdomain="subdomain" :repo="landing.repo" :branch="landing.branch" />
  </TakeoverSheet>
</template>

<script setup lang="ts">
/**
 * Takes over the screen, on any page, when a landing is about to use the
 * developer's SSH key: says what for and waits for their yes, since the key's
 * own prompt only says that it's wanted. Then shows how it goes until closed.
 */
import { computed } from "vue";
import type { Landing } from "@saflib/dev-site-spec";
import { useCancelLanding } from "@saflib/dev-site-sdk/requests/landings/cancel";
import { useConfirmLanding } from "@saflib/dev-site-sdk/requests/landings/confirm";
import { useLandings } from "@saflib/dev-site-sdk/requests/landings/list";
import { useLandSheet } from "../../sheets.ts";
import ReviewLand from "./ReviewLand.vue";
import TakeoverSheet from "./TakeoverSheet.vue";

const TITLES = { "sign-in": "First: get the GitHub token", push: "1 of 2: Push the branch", merge: "2 of 2: Merge" };

const props = defineProps<{ subdomain: string }>();

const sheet = useLandSheet();
const query = useLandings(props.subdomain);
const confirm = useConfirmLanding(props.subdomain);
const cancel = useCancelLanding(props.subdomain);
const landing = computed(() => sheet.pick(query.data.value?.landings ?? []));
const step = computed(() => landing.value?.step ?? null);
const target = computed(() => ({ branch: landing.value!.branch, ...(landing.value!.repo ? { repo: landing.value!.repo } : {}) }));
const problem = computed(() => (confirm.error.value ?? cancel.error.value)?.message ?? null);

function goAhead({ action, commit }: NonNullable<Landing["step"]>) {
  // So it stays up, to show whether the key was given.
  sheet.open(landing.value!);
  confirm.mutate({ ...target.value, action, commit });
}
</script>
