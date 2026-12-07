<template>
  <v-progress-circular
    v-if="visual.spinner"
    size="14"
    width="2"
    :color="visual.color"
    indeterminate
    class="plan-nav-icon"
  />
  <v-icon v-else size="16" :color="visual.color" :icon="visual.icon" class="plan-nav-icon" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useSendFreeformAgentMessageMutation } from "@saflib/workflows-sdk/requests/runs/agent-message";
import { useWorkflowRunsQuery } from "@saflib/workflows-sdk/requests/runs/list-by-workflow";
import { runStatusVisual, NOT_RUN_YET_ICON, type RunStatusVisual } from "../run-status-visual.ts";
import { useRunOrchestrator } from "../run-orchestrator.ts";
import { isRunAdvancingForDisplay } from "../run-client-advancing.ts";

const props = defineProps<{
  filePath: string;
  kind: "markdown" | "workflow" | "text";
}>();

// Only workflow (.yaml/.yml) files have a run history worth showing a
// status icon for — `.md`/other files just get a plain, fixed doc icon.
const runsQuery = useWorkflowRunsQuery(() =>
  props.kind === "workflow" ? props.filePath : undefined,
);
const mostRecentRun = computed(() => runsQuery.data.value?.runs[0]);
const orchestrator = useRunOrchestrator();
const agentMessageMutation = useSendFreeformAgentMessageMutation();

const visual = computed<RunStatusVisual>(() => {
  if (props.kind === "markdown") {
    return { label: "doc", spinner: false, icon: "mdi-file-document-outline" };
  }
  if (props.kind === "text") {
    return { label: "file", spinner: false, icon: "mdi-file-outline" };
  }
  if (!mostRecentRun.value) {
    return { label: "not run yet", spinner: false, icon: NOT_RUN_YET_ICON };
  }
  const run = mostRecentRun.value;
  const isAdvancing = isRunAdvancingForDisplay(run.id, run.is_advancing, {
    activeRunId: orchestrator.activeRunId.value,
    advancePending: orchestrator.drivePending.value,
    agentMessagePendingRunId: agentMessageMutation.isPending.value
      ? agentMessageMutation.variables.value?.runId
      : undefined,
  });
  return runStatusVisual({ ...run, is_advancing: isAdvancing });
});
</script>

<style scoped>
.plan-nav-icon {
  flex: 0 0 auto;
}
</style>
