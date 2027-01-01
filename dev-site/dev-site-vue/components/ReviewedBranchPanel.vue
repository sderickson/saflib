<template>
  <v-card variant="outlined" data-test="reviewed-branch">
    <header class="branch__head">
      <div class="d-flex align-center ga-2">
        <h2 class="branch__name">{{ branch.title }}</h2>
        <v-spacer />
        <v-btn size="x-small" variant="text" title="Takes it off this list until it has new commits" @click="$emit('hide')">Hide</v-btn>
      </div>
      <div class="text-caption text-medium-emphasis branch__where">
        {{ branch.target }} · {{ branch.branch }} · <router-link :to="reviewLink(branch)">Review {{ branch.head.slice(0, 9) }}</router-link>
      </div>
    </header>

    <JobStageBar :subdomain="subdomain" :work="branch" :stage="branch.stage">
      <v-btn v-if="branch.stage.name === 'done'" size="small" variant="flat" color="primary" :loading="remove.isPending.value" data-test="clean-up" title="Deletes the branch from your checkout. Its work is on the main branch." @click="remove.mutate({ target: branch.target, branch: branch.branch, head: branch.head })">Clean up</v-btn>
    </JobStageBar>
    <v-alert v-if="remove.error.value" type="warning" variant="tonal" density="compact" class="ma-2">{{ remove.error.value.message }}</v-alert>

    <div class="branch__notes">
      <p class="text-medium-emphasis">This branch isn't an agent job's: it's worked on in your checkout. These are its review notes.</p>
      <v-alert v-if="query.error.value" type="error" variant="tonal" density="compact">{{ query.error.value.message }}</v-alert>
      <template v-if="narrative">
        <ReviewMarkdown :source="narrative.overview" />
        <ul class="branch__bundles">
          <li v-for="bundle in narrative.bundles" :key="bundle.slug">{{ bundle.title }}</li>
        </ul>
      </template>
    </div>
  </v-card>
</template>

<script setup lang="ts">
/** A branch that isn't a job's: what's next for it, and what its review notes say it does. */
import { computed } from "vue";
import type { ReviewedBranch } from "@saflib/dev-site-spec";
import { useDeleteLandedBranch } from "@saflib/dev-site-sdk/requests/agent-jobs/delete-branch";
import { useReviewNarrative } from "@saflib/dev-site-sdk/requests/review/narrative";
import { jobRepo, reviewLink } from "../agent-jobs.ts";
import JobStageBar from "./JobStageBar.vue";
import ReviewMarkdown from "./review/ReviewMarkdown.vue";

const props = defineProps<{ subdomain: string; branch: ReviewedBranch }>();
defineEmits<{ hide: [] }>();

const remove = useDeleteLandedBranch(props.subdomain);
const query = useReviewNarrative(props.subdomain, "", () => props.branch.branch, () => jobRepo(props.branch));
const narrative = computed(() => query.data.value?.narrative ?? null);
</script>

<style scoped>
.branch__head {
  padding: 10px 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.branch__name {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
}
.branch__where {
  overflow-wrap: anywhere;
}
.branch__notes {
  padding: 12px;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}
.branch__bundles {
  padding-left: 20px;
}
</style>
