<template>
  <section v-if="narrative || main" class="review-repo" :data-repo="repo ?? '.'">
    <div v-if="!main" class="review-repo__label">
      <v-icon icon="mdi-source-branch" size="16" />
      {{ repo }}
      <span class="text-medium-emphasis">· submodule, its own branch and PR</span>
    </div>
    <v-progress-linear v-if="reviewQuery.isPending.value || narrativeQuery.isPending.value" indeterminate />
    <v-alert v-else-if="reviewQuery.isError.value" type="error" variant="tonal">{{ reviewQuery.error.value?.message }}</v-alert>
    <template v-else-if="review">
      <div v-if="narrative" class="review-repo__overview">
        <div class="review-repo__overview-head">
          <h2>{{ narrative.title }}</h2>
          <v-btn
            v-if="!narrative.landed"
            size="small"
            variant="tonal"
            :prepend-icon="copied ? 'mdi-check' : 'mdi-content-copy'"
            data-test="copy-for-pr"
            @click="copyForPullRequest"
          >
            {{ copied ? "Copied" : "Copy for PR" }}
          </v-btn>
          <v-chip v-if="narrative.landed" size="small" color="success" prepend-icon="mdi-source-merge" data-test="landed-chip">Landed</v-chip>
        </div>
        <ReviewMarkdown :source="narrative.overview" />
        <p v-if="questionCounts.total" class="review-repo__questions text-body-2" data-test="question-counts">
          <v-icon icon="mdi-help-circle-outline" size="16" />
          {{ questionCounts.total }} question{{ questionCounts.total === 1 ? "" : "s" }}:
          {{ questionCounts.summary }}
        </p>
      </div>
      <p v-else class="text-body-2 text-medium-emphasis">
        No narrative yet. The branch's author writes one with <code>saf-dev-site review narrative</code> (or
        <code>PUT /api/review/narrative</code>): an overview, then features, fixes and refactorings that claim commits.
      </p>
      <ReviewBundleCard
        v-for="b in bundles"
        :key="b.slug"
        :bundle="b"
        :branch="narrative?.branch ?? headRef"
        :repo="repo"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :base="review.base.hash"
        :head="review.head.hash"
        :landed="!!narrative?.landed"
      />
      <p v-if="narrative?.landed" class="text-body-2" data-test="landed">{{ landedSummary }}</p>
      <div v-else-if="narrative && main" class="review-repo__land" data-test="land-box">
        <v-alert v-if="movedOn" type="warning" variant="tonal" density="compact" data-test="moved-on">
          {{ movedOn.length ? `${movedOn.length} new ${movedOn.length === 1 ? "commit" : "commits"} since you opened this page:` : "The branch has been rewritten since you opened this page." }}
          <ul v-if="movedOn.length">
            <li v-for="commit in movedOn" :key="commit.hash"><code>{{ commit.hash.slice(0, 9) }}</code> {{ commit.subject }}</li>
          </ul>
          <template #append>
            <v-btn size="small" variant="text" data-test="seen" @click="seen = review.head.hash">I've looked</v-btn>
          </template>
        </v-alert>
        <ReviewLand :subdomain="subdomain" :repo="repo" :branch="narrative.branch" :base="narrative.base" :commit="movedOn ? null : seen" />
        <ReviewDeploy :subdomain="subdomain" :repo="repo" :branch="narrative.branch" :commit="movedOn ? null : seen" />
        <span class="text-body-2 text-medium-emphasis">Either one is your approval of {{ seen?.slice(0, 9) }}, and nothing after it.</span>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, provide, ref, watch } from "vue";
import ReviewBundleCard from "./ReviewBundleCard.vue";
import ReviewDeploy from "./ReviewDeploy.vue";
import ReviewLand from "./ReviewLand.vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import { fetchReviewExport } from "@saflib/dev-site-sdk/requests/review/export";
import { useBranchReview } from "@saflib/dev-site-sdk/requests/review/get";
import { useReviewNarrative } from "@saflib/dev-site-sdk/requests/review/narrative";
import { COMMIT_CONTEXT_KEY, REVIEW_REPO_KEY, buildCommitContext, type ReviewBundle } from "../../review-format.ts";

/**
 * One repository's review: its narrative's overview, then each bundle. The
 * repository the page is about (`main`) always shows; its submodules only
 * when their branch has a narrative.
 */
const props = defineProps<{ repo: string | null; main?: boolean; subdomain: string; baseRef: string; headRef: string }>();

const reviewQuery = useBranchReview(props.subdomain, () => props.baseRef, () => props.headRef, () => props.repo);
const review = computed(() => reviewQuery.data.value?.review ?? null);
const narrativeQuery = useReviewNarrative(props.subdomain, () => props.baseRef, () => props.headRef, () => props.repo);
const narrative = computed(() => narrativeQuery.data.value?.narrative ?? null);

/** The head the reviewer has seen, so the one they land: the page can come to show a later one by itself. */
const seen = ref<string | null>(null);
watch(() => review.value?.head.hash, (head) => (seen.value ??= head ?? null), { immediate: true });
/** What the branch has that the reviewer hasn't seen, oldest first; empty when what they saw isn't in it any more, null when it hasn't moved. */
const movedOn = computed(() => {
  if (!review.value || !seen.value || seen.value === review.value.head.hash) return null;
  const at = review.value.commits.findIndex(({ hash }) => hash === seen.value);
  return at < 0 ? [] : review.value.commits.slice(at + 1);
});
const when = (at: string) => new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
/** When it landed, and what was kept of its review. */
const landedSummary = computed(() => {
  const landed = narrative.value?.landed;
  if (!landed) return "";
  const parts = [`Landed ${when(landed.landed_at)}${landed.pull_request ? ` as #${landed.pull_request}` : ""}, in ${landed.merge.slice(0, 8)}.`];
  if (!landed.saved) parts.push("Its review notes weren't kept, so this is what its commits say.");
  return parts.join(" ");
});
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
/** The review as a PR description (what `saf-dev-site review export` prints), on the clipboard. */
async function copyForPullRequest() {
  if (!narrative.value || typeof navigator.clipboard?.writeText !== "function") return;
  await navigator.clipboard.writeText(await fetchReviewExport(props.subdomain, props.baseRef, props.headRef, props.repo));
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => (copied.value = false), 2000);
}

/** How the narrative's questions stand: "2 unanswered, 1 waiting on the author". */
const questionCounts = computed(() => {
  const questions = narrative.value?.bundles.flatMap((b) => b.questions) ?? [];
  const labels = { unanswered: "unanswered", changed: "changed since you answered", waiting: "waiting on the author", settled: "settled" } as const;
  const summary = (Object.keys(labels) as Array<keyof typeof labels>)
    .map((s) => [labels[s], questions.filter((q) => q.status === s).length] as const)
    .filter(([, n]) => n)
    .map(([label, n]) => `${n} ${label}`)
    .join(", ");
  return { total: questions.length, summary };
});

/** The narrative's bundles, then commits no bundle claims yet. */
const bundles = computed<ReviewBundle[]>(() => {
  const list = [...(narrative.value?.bundles ?? [])];
  const unassigned = narrativeQuery.data.value?.unassigned ?? [];
  if (unassigned.length) list.push({ slug: "unassigned", kind: "chore", title: narrative.value?.landed ? "Not in its notes" : "Not in a bundle yet", summary: "", commits: unassigned, questions: [], comments: [], verify: null });
  return list;
});
provide(
  REVIEW_REPO_KEY,
  computed(() => props.repo),
);
provide(
  COMMIT_CONTEXT_KEY,
  computed(() => buildCommitContext(review.value?.commits ?? [], narrative.value?.bundles ?? [])),
);
</script>

<style scoped>
.review-repo {
  margin-bottom: 32px;
}
.review-repo__label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 600;
  font-size: 0.9rem;
  padding: 6px 0;
  margin-bottom: 8px;
  border-top: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-repo__overview {
  margin-bottom: 16px;
  max-width: 900px;
}
.review-repo__land {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  max-width: 900px;
  padding: 12px 16px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}
.review-repo__overview-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}
.review-repo__overview h2 {
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0;
}
</style>
