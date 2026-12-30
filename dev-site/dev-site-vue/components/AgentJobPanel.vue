<template>
  <v-card variant="outlined" class="job" data-test="agent-job">
    <header class="job__head">
      <div class="d-flex align-center ga-2">
        <h2 class="job__name">{{ job.title }}</h2>
        <v-spacer />
        <v-btn v-if="job.status === 'working' || job.memory_mb !== null" size="x-small" variant="text" :loading="stop.isPending.value" @click="stop.mutate({ id: job.id })">Stop</v-btn>
        <v-btn v-if="!busy && look.kind !== 'over'" size="x-small" variant="text" :loading="remove.isPending.value" @click="deleteJob()">Delete</v-btn>
      </div>
      <div class="text-caption text-medium-emphasis job__branch">
        {{ job.id }} · {{ job.branch }}<template v-if="job.fetched_commit"> · <router-link :to="reviewLink(job)">Review {{ job.fetched_commit.slice(0, 9) }}</router-link></template>
      </div>
    </header>

    <v-alert :color="look.color" variant="tonal" density="compact" rounded="0" class="job__stage" data-test="job-stage">
      <div class="d-flex flex-wrap align-center ga-3">
        <v-progress-circular v-if="look.kind === 'busy' && !landable" indeterminate size="16" width="2" />
        <ReviewLand v-if="landable" :subdomain="subdomain" :repo="jobRepo(job)" :branch="job.branch" />
        <template v-else>
          <span class="job__next">{{ NEXT[stage.name] }} {{ stage.detail }}</span>
          <v-spacer />
          <v-btn v-if="stage.name === 'review'" :to="reviewLink(job)" size="small" variant="flat" color="primary">Review</v-btn>
          <v-btn v-if="look.kind === 'over'" size="small" variant="flat" color="primary" :loading="remove.isPending.value" @click="deleteJob()">Delete</v-btn>
        </template>
      </div>
    </v-alert>

    <AgentJobRun v-if="job.status !== 'preparing' && job.status !== 'failed'" :subdomain="subdomain" :job="job" :log="query.data.value?.run_log ?? ''" />

    <div ref="scroller" class="job__log" tabindex="0" role="log" :aria-label="`${job.id}'s conversation`" @scroll="onScroll">
      <v-alert v-if="query.error.value" type="error" variant="tonal" density="compact">{{ query.error.value.message }}</v-alert>
      <template v-for="event in events" :key="event.n">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-if="event.kind === 'agent'" class="job__agent" v-html="renderMarkdown(event.text)" />
        <div v-else-if="event.kind === 'you'" class="job__you">{{ event.text }}</div>
        <details v-else-if="event.kind === 'tool' && event.detail" class="job__tool">
          <summary>{{ event.text }}</summary>
          <pre>{{ event.detail }}</pre>
        </details>
        <div v-else :class="event.kind === 'tool' ? 'job__tool' : ['job__note', { 'text-error': event.kind === 'failed' }]">{{ event.text }}</div>
      </template>
    </div>

    <v-alert v-if="refused" type="warning" variant="tonal" density="compact" class="ma-2">
      {{ refused }}
      <template #append>
        <v-btn size="small" variant="text" @click="deleteJob(true)">Delete anyway</v-btn>
      </template>
    </v-alert>
    <v-alert v-else-if="problem" type="error" variant="tonal" density="compact" class="ma-2">{{ problem }}</v-alert>

    <form v-if="job.status !== 'failed'" class="job__reply" @submit.prevent="reply">
      <v-textarea
        v-model="message"
        :label="busy ? 'You can reply once it\'s done' : starting ? 'You can reply once the product has started' : 'Reply'"
        :disabled="busy"
        rows="1"
        max-rows="8"
        auto-grow
        density="compact"
        variant="outlined"
        hide-details
        @keydown.enter.meta.prevent="reply"
        @keydown.enter.ctrl.prevent="reply"
      />
      <v-btn type="submit" color="primary" variant="tonal" :disabled="busy || starting || !message.trim()" :loading="send.isPending.value">Send</v-btn>
    </form>
  </v-card>
</template>

<script setup lang="ts">
/** One agent job: what's next for its branch, its conversation as it happens, and a box to reply in. */
import { computed, nextTick, ref, watch } from "vue";
import { useDeleteAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/delete";
import { useAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/get";
import { useSendAgentJobMessage } from "@saflib/dev-site-sdk/requests/agent-jobs/send-message";
import { useStopAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/stop";
import type { AgentJobStage } from "@saflib/dev-site-spec";
import { jobRepo, reviewLink, STAGES, type ListedJob } from "../agent-jobs.ts";
import { renderAgentMarkdown as renderMarkdown } from "../agent-markdown.ts";
import AgentJobRun from "./AgentJobRun.vue";
import ReviewLand from "./review/ReviewLand.vue";

/** `listed`: the job as the list has it; its own request is fresher. */
const props = defineProps<{ subdomain: string; listed: ListedJob }>();

/** What each stage asks for, or says is going on. */
const NEXT: Record<AgentJobStage["name"], string> = {
  "setting-up": "Cloning the repository and installing its dependencies.",
  working: "The agent is working.",
  reply: "It's waiting for you.",
  review: "Ready for you to review.",
  land: "Approved.",
  landing: "Landing.",
  "land-failed": "Landing failed.",
  deploy: "Landed, and not in production yet. Deploy it from a terminal; this notices within a minute or so.",
  done: "Nothing left to do here.",
  failed: "It couldn't be set up; what went wrong is below.",
};

const query = useAgentJob(props.subdomain, props.listed);
const send = useSendAgentJobMessage(props.subdomain);
const stop = useStopAgentJob(props.subdomain);
const remove = useDeleteAgentJob(props.subdomain);

// Memory comes from the list, which asks for it.
const job = computed(() => ({ ...(query.data.value?.job ?? props.listed), memory_mb: props.listed.memory_mb }));
const events = computed(() => query.data.value?.events ?? []);
const busy = computed(() => job.value.status === "preparing" || job.value.status === "working");
const starting = computed(() => job.value.run?.status === "starting");
// Its own request notices a turn starting or ending before the list does.
const stage = computed<AgentJobStage>(() => {
  if (job.value.status === "working" && props.listed.stage.name !== "working") return { name: "working", detail: null };
  return props.listed.stage;
});
const look = computed(() => STAGES[stage.value.name]);
const landable = computed(() => ["land", "landing", "land-failed"].includes(stage.value.name));
const deleteJob = (force?: boolean) => remove.mutate({ id: job.value.id, force });
const refused = computed(() => (remove.error.value?.status === 409 && !busy.value ? remove.error.value.message : null));
const problem = computed(() => (send.error.value ?? stop.error.value ?? remove.error.value)?.message);

const message = ref("");
const reply = () => {
  if (busy.value || starting.value || !message.value.trim()) return;
  send.mutate({ id: job.value.id, message: message.value }, { onSuccess: () => (message.value = "") });
};

// Keep up with the conversation, unless it's been scrolled up to read.
const scroller = ref<HTMLElement>();
let atEnd = true;
const onScroll = () => {
  const el = scroller.value!;
  atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
};
watch(
  () => events.value.length,
  async () => {
    await nextTick();
    if (atEnd && scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
  },
  { immediate: true },
);
</script>

<style scoped>
.job {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
}
.job__head {
  padding: 10px 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.job__name {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
}
.job__stage {
  flex: none;
}
.job__next,
.job__stage :deep(.review-land) {
  color: rgb(var(--v-theme-on-surface));
}
.job__branch {
  overflow-wrap: anywhere;
}
.job__log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}
.job__log > * {
  flex: none;
}
.job__you {
  white-space: pre-wrap;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.1);
}
.job__tool,
.job__note {
  font-size: 0.8125rem;
}
.job__tool,
.job__note:not(.text-error) {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.job__tool summary {
  cursor: pointer;
}
.job__tool pre,
.job__agent :deep(pre) {
  white-space: pre-wrap;
  max-height: 300px;
  overflow: auto;
  padding: 8px;
  margin: 4px 0;
  border-radius: 6px;
  background: rgba(var(--v-theme-on-surface), 0.05);
}
.job__agent :deep(p),
.job__agent :deep(ul),
.job__agent :deep(ol),
.job__agent :deep(table) {
  margin-bottom: 8px;
}
.job__agent :deep(ul),
.job__agent :deep(ol) {
  padding-left: 20px;
}
.job__agent :deep(table) {
  display: block;
  overflow-x: auto;
}
.job__reply {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 12px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
