<template>
  <v-bottom-sheet :model-value="Boolean(landing)" height="100%" max-height="100%" scrollable @update:model-value="landing && sheet.close(landing)">
    <v-card v-if="landing" height="100%" data-test="land-sheet">
      <v-toolbar density="compact" color="transparent">
        <v-toolbar-title class="text-body-1">Landing {{ landing.branch }}{{ landing.repo ? ` in ${landing.repo.slice(1)}` : "" }}</v-toolbar-title>
        <v-btn icon="mdi-close" title="Close. It keeps going, and waits for you where it needs to." aria-label="Close" data-test="close-land" @click="sheet.close(landing)" />
      </v-toolbar>
      <v-divider />
      <v-card-text>
        <div class="land-sheet__body">
          <v-alert v-if="problem" type="warning" variant="tonal" density="compact" class="mb-3">{{ problem }}</v-alert>
          <div v-if="step" data-test="land-step">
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
            <div class="d-flex ga-3 mt-4">
              <v-btn color="primary" variant="flat" :loading="confirm.isPending.value" data-test="confirm-land" @click="goAhead(step)">
                {{ step.action === "merge" ? `Merge into ${step.base}` : step.action === "push" ? "Push" : "Get the token" }}
              </v-btn>
              <v-btn variant="text" data-test="later-land" @click="sheet.close(landing)">Not now</v-btn>
              <v-spacer />
              <v-btn variant="text" color="error" :loading="cancel.isPending.value" data-test="cancel-land" @click="cancel.mutate(target)">Stop this landing</v-btn>
            </div>
          </div>
          <ReviewLand v-else :subdomain="subdomain" :repo="landing.repo" :branch="landing.branch" />
        </div>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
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
import { useLandSheet } from "../../land-sheet.ts";
import ReviewLand from "./ReviewLand.vue";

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

<style scoped>
.land-sheet__body {
  max-width: 800px;
  margin: 0 auto;
}
.land-sheet__body h1 {
  font-size: 1.5rem;
  margin-bottom: 12px;
}
.land-sheet__body h2 {
  font-size: 1rem;
  margin: 12px 0 4px;
}
.land-sheet__body ul {
  padding-left: 20px;
  margin-bottom: 12px;
}
</style>
