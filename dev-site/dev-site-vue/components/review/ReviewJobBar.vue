<template>
  <v-alert v-if="job" variant="tonal" density="compact" class="mb-3" data-test="review-job">
    <div class="d-flex flex-wrap align-center ga-3">
      <span>
        By the agent <router-link :to="`/jobs/${job.id}`">{{ job.id }}</router-link>{{ busy ? ", which is working on it now" : "" }}.
      </span>
      <v-spacer />
      <span v-if="send.error.value" class="text-error">{{ send.error.value.message }}</span>
      <span v-else-if="sent">Sent.</span>
      <v-btn v-if="message" size="small" color="primary" :disabled="busy" :loading="send.isPending.value" @click="sendReview">Send my review to the agent</v-btn>
      <span v-else class="text-medium-emphasis">Comment on a bundle, then send it your review from here.</span>
    </div>
  </v-alert>
</template>

<script setup lang="ts">
/** On the review of an agent's branch: whose it is, and a way to send it the comments and answers. */
import { computed, ref } from "vue";
import type { ReviewNarrative } from "@saflib/dev-site-spec";
import { useAgentJobs } from "@saflib/dev-site-sdk/requests/agent-jobs/list";
import { useSendAgentJobMessage } from "@saflib/dev-site-sdk/requests/agent-jobs/send-message";
import { jobOfReview, reviewMessage } from "../../agent-jobs.ts";

const props = defineProps<{ subdomain: string; repo: string | null; headRef: string; narrative: ReviewNarrative | null }>();

const jobs = useAgentJobs(props.subdomain);
const send = useSendAgentJobMessage(props.subdomain);
const job = computed(() => jobOfReview(jobs.data.value?.jobs ?? [], props.repo, props.headRef));
const busy = computed(() => job.value?.status !== "idle");
const message = computed(() => props.narrative && reviewMessage(props.narrative));

const sent = ref(false);
function sendReview() {
  if (!job.value || !message.value) return;
  sent.value = false;
  send.mutate({ id: job.value.id, message: message.value }, { onSuccess: () => (sent.value = true) });
}
</script>
