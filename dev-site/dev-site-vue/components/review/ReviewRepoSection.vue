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
          <v-chip v-else-if="approvalState === 'approved'" size="small" color="success" prepend-icon="mdi-check-decagram" data-test="approval-chip">
            Approved to land
          </v-chip>
          <v-chip v-else-if="approvalState === 'stale'" size="small" color="warning" prepend-icon="mdi-alert" data-test="approval-chip">
            New commits since your approval
          </v-chip>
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
      <div v-else-if="narrative" class="review-repo__approve" data-test="approval">
        <template v-if="approvalState === 'approved'">
          <span class="text-body-2">
            <v-icon icon="mdi-check-decagram" color="success" size="18" />
            You approved {{ shortHead }} to land {{ approvedAt }}.
          </span>
          <v-btn size="small" variant="text" :loading="approve.isPending.value" data-test="withdraw" @click="setApproved(false)">
            Withdraw
          </v-btn>
          <ReviewLand v-if="main" :subdomain="subdomain" :repo="repo" :branch="narrative.branch" :base="narrative.base" />
          <ReviewDeploy v-if="main" :subdomain="subdomain" :repo="repo" :branch="narrative.branch" />
        </template>
        <template v-else>
          <span class="text-body-2">
            <template v-if="approvalState === 'stale'">
              You approved {{ narrative.approval?.head.slice(0, 8) }}; the branch is now at {{ shortHead }}. Land waits for you to approve
              what's new.
            </template>
            <template v-else>Land waits until you approve the branch as it is now ({{ shortHead }}).</template>
          </span>
          <v-btn
            size="small"
            color="primary"
            prepend-icon="mdi-check"
            :loading="approve.isPending.value"
            data-test="approve"
            @click="setApproved(true)"
          >
            Approve to land
          </v-btn>
        </template>
        <v-alert v-if="approveError" type="warning" variant="tonal" density="compact" class="mt-2">{{ approveError }}</v-alert>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, provide, ref } from "vue";
import ReviewBundleCard from "./ReviewBundleCard.vue";
import ReviewDeploy from "./ReviewDeploy.vue";
import ReviewLand from "./ReviewLand.vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import { fetchReviewExport } from "@saflib/dev-site-sdk/requests/review/export";
import { useBranchReview } from "@saflib/dev-site-sdk/requests/review/get";
import { useReviewNarrative } from "@saflib/dev-site-sdk/requests/review/narrative";
import { usePutReviewApproval } from "@saflib/dev-site-sdk/requests/review/approval";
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

/** Whether the reviewer approved the branch to land: at its current head, at an earlier one, or not at all. */
const approvalState = computed<"approved" | "stale" | "none">(() => {
  const n = narrative.value;
  if (!n?.approval) return "none";
  return n.approval.head === n.head_sha ? "approved" : "stale";
});
const shortHead = computed(() => narrative.value?.head_sha.slice(0, 8) ?? "");
const when = (at: string) => new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const approvedAt = computed(() => (narrative.value?.approval ? when(narrative.value.approval.approved_at) : ""));
/** When it landed, and what was kept of its review. */
const landedSummary = computed(() => {
  const landed = narrative.value?.landed;
  if (!landed) return "";
  const parts = [`Landed ${when(landed.landed_at)}${landed.pull_request ? ` as #${landed.pull_request}` : ""}, in ${landed.merge.slice(0, 8)}.`];
  if (!landed.saved) parts.push("Its review notes weren't kept, so this is what its commits say.");
  else if (approvedAt.value) parts.push(`You approved it ${approvedAt.value}.`);
  return parts.join(" ");
});
const approve = usePutReviewApproval(props.subdomain);
const approveError = ref("");
/** Approve the head this page shows (refused if the branch moved on since it loaded), or withdraw. */
async function setApproved(approved: boolean) {
  if (!narrative.value) return;
  approveError.value = "";
  try {
    await approve.mutateAsync({
      approved,
      head_sha: narrative.value.head_sha,
      base: props.baseRef,
      head: props.headRef,
      ...(props.repo ? { repo: props.repo } : {}),
    });
  } catch (e) {
    approveError.value = e instanceof Error ? e.message : String(e);
  }
}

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
.review-repo__approve {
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
