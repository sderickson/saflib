<template>
  <TakeoverSheet
    name="deploy"
    :open="Boolean(deployment)"
    :title="`Deploying ${deployment?.branch ?? 'the main branch'} of ${deployment?.repo.slice(1)}`"
    :problem="problem"
    :confirm-text="question && (question === 'compare' ? 'Compare' : `Deploy ${plan!.commit.slice(0, 9)} to production`)"
    stop-text="Stop this deploy"
    :confirming="confirm.isPending.value"
    :stopping="cancel.isPending.value"
    @close="deployment && sheet.close(deployment)"
    @confirm="goAhead()"
    @stop="cancel.mutate({ repo: deployment!.repo })"
  >
    <template #question>
      <template v-if="comparison">
        <h1>1 of 2: Compare with production</h1>
        <p>Connects to <strong>{{ list(comparison.servers) }}</strong> and reads what's running there, to see what <code>{{ comparison.commit.slice(0, 9) }}</code> would change. Nothing is changed yet.</p>
        <p class="mt-3">{{ keyNote(comparison.servers) }}</p>
      </template>
      <template v-else-if="plan">
        <h1>2 of 2: Deploy to production</h1>
        <p>Changes <strong>{{ list(plan.servers) }}</strong>, in this order:</p>
        <ul data-test="deploy-plan">
          <li v-for="item in plan.deploys" :key="item.dir">
            <strong>{{ item.dir }}</strong>: {{ item.changes.join(", ") }}<span v-if="item.from" class="text-medium-emphasis"> (now at {{ item.from.slice(0, 9) }})</span>
          </li>
        </ul>
        <p v-if="plan.skipped.length">Left out, as it has never been deployed: {{ plan.skipped.join(", ") }}.</p>
        <v-alert v-for="warning in plan.warnings" :key="warning" type="warning" variant="tonal" density="compact" class="mb-2" data-test="deploy-warning">{{ warning }}</v-alert>
        <p class="mt-3">{{ keyNote(plan.servers) }} This plan is good for 15 minutes.</p>
      </template>
    </template>
    <ReviewDeploy v-if="deployment" :subdomain="subdomain" :repo="deployment.repo" />
  </TakeoverSheet>
</template>

<script setup lang="ts">
/**
 * Takes over the screen, on any page, when a deploy is about to use the
 * developer's SSH key: to compare with production, then to change it. Says
 * what for and waits for their yes, then shows how it goes until closed.
 */
import { computed } from "vue";
import { useCancelDeployment } from "@saflib/dev-site-sdk/requests/deployments/cancel";
import { useConfirmDeployment } from "@saflib/dev-site-sdk/requests/deployments/confirm";
import { useDeployments } from "@saflib/dev-site-sdk/requests/deployments/list";
import { useDeploySheet } from "../../sheets.ts";
import ReviewDeploy from "./ReviewDeploy.vue";
import TakeoverSheet from "./TakeoverSheet.vue";

const props = defineProps<{ subdomain: string }>();

const sheet = useDeploySheet();
const query = useDeployments(props.subdomain);
const confirm = useConfirmDeployment(props.subdomain);
const cancel = useCancelDeployment(props.subdomain);
const deployment = computed(() => sheet.pick(query.data.value?.deployments ?? []));
const comparison = computed(() => deployment.value?.comparison ?? null);
const plan = computed(() => deployment.value?.plan ?? null);
const question = computed(() => (deployment.value?.status === "waiting" ? (comparison.value ? "compare" : plan.value && "deploy") : null));
const problem = computed(() => (confirm.error.value ?? cancel.error.value)?.message ?? null);

const list = (servers: string[]) => new Intl.ListFormat("en").format(servers);
const keyNote = (servers: string[]) =>
  `When you press the button, your SSH agent (1Password, say) asks to use your key${servers.length > 1 ? `, once for each of the ${servers.length} servers` : ""}. Answer within a minute, or it gives up.`;

function goAhead() {
  // So it stays up, to show whether the key was given.
  sheet.open(deployment.value!);
  confirm.mutate({ repo: deployment.value!.repo, action: question.value!, commit: (comparison.value ?? plan.value)!.commit });
}
</script>
