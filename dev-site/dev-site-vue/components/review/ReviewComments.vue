<template>
  <div class="review-comments" data-test="review-comments">
    <div v-for="c in comments" :key="c.id" class="review-comments__item" :data-comment="c.id">
      <ReviewMarkdown :source="c.body" />
      <div class="review-comments__meta">
        {{ when(c.created_at) }}
        <button v-if="!landed" type="button" class="review-comments__delete" data-test="delete-comment" @click="remove(c.id)">Delete</button>
      </div>
    </div>
    <v-textarea
      v-if="!landed"
      v-model="draft"
      placeholder="Comment on this…"
      rows="1"
      auto-grow
      density="compact"
      variant="outlined"
      hide-details
      data-test="comment-input"
      @keydown.meta.enter="submit"
      @keydown.ctrl.enter="submit"
    />
    <div v-if="draft.trim()" class="review-comments__actions">
      <v-btn size="small" color="primary" variant="flat" :loading="create.isPending.value" data-test="post-comment" @click="submit">Comment</v-btn>
      <span class="text-caption text-medium-emphasis">⌘↵</span>
    </div>
    <p v-if="create.isError.value" class="text-error text-caption ma-0">{{ create.error.value?.message }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import { useCreateReviewComment } from "@saflib/dev-site-sdk/requests/review/create-comment";
import { useDeleteReviewComment } from "@saflib/dev-site-sdk/requests/review/delete-comment";

/**
 * The reviewer's comments on one bundle, and a box to add one. Comments are
 * kept by the dev site, apart from the narrative, for the author to read
 * (`saf-dev-site review comments`).
 */
const props = defineProps<{
  comments: Array<{ id: string; body: string; created_at: string }>;
  bundle: string;
  subdomain: string;
  baseRef: string;
  headRef: string;
  repo?: string | null;
  /** The branch landed: its comments stay as they were. */
  landed?: boolean;
}>();
const draft = ref("");
const create = useCreateReviewComment(props.subdomain);
const del = useDeleteReviewComment(props.subdomain);

async function submit() {
  const body = draft.value.trim();
  if (!body || create.isPending.value) return;
  await create.mutateAsync({
    bundle: props.bundle,
    body,
    base: props.baseRef,
    head: props.headRef,
    ...(props.repo ? { repo: props.repo } : {}),
  });
  draft.value = "";
}

function remove(id: string) {
  del.mutate({ id, head: props.headRef, repo: props.repo });
}

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
</script>

<style scoped>
.review-comments {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.review-comments__item {
  border-left: 3px solid rgba(var(--v-theme-primary), 0.5);
  padding: 2px 0 2px 10px;
  font-size: 0.88rem;
}
.review-comments__meta {
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  display: flex;
  gap: 8px;
}
.review-comments__delete {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.review-comments__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
