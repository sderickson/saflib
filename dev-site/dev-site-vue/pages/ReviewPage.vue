<template>
  <div class="review-page">
    <header class="review-page__head">
      <div class="review-page__title">
        <h1>Review</h1>
        <form class="review-page__refs" @submit.prevent="applyRefs">
          <v-text-field v-model="headInput" density="compact" variant="outlined" hide-details label="Branch" class="review-page__ref" />
          <span class="text-medium-emphasis">since its fork from</span>
          <v-text-field v-model="baseInput" density="compact" variant="outlined" hide-details label="Base" class="review-page__ref" />
          <v-btn type="submit" size="small" variant="tonal">Go</v-btn>
        </form>
      </div>
      <div v-if="review" class="review-page__meta">
        <span>{{ review.packages.length }} packages changed</span>
        <span v-if="review.distribution.packages_added.length">· {{ review.distribution.packages_added.length }} new</span>
        <span v-if="review.distribution.packages_removed.length">· {{ review.distribution.packages_removed.length }} removed</span>
        <span>· interface <ReviewCounts :counts="totals.interface" /></span>
        <span>· data model <ReviewCounts :counts="totals.data_model" /></span>
        <span class="text-medium-emphasis">· {{ review.base.hash.slice(0, 8) }}..{{ review.head.hash.slice(0, 8) }} · built in {{ review.built_ms }} ms</span>
      </div>
    </header>

    <div v-if="query.isPending.value" class="review-page__loading">
      <v-progress-linear indeterminate />
      <p class="text-body-2 text-medium-emphasis">Building the review (the first build for a branch parses changed files; later ones are cached)…</p>
    </div>
    <v-alert v-else-if="query.isError.value" type="error" variant="tonal">{{ query.error.value?.message }}</v-alert>

    <template v-else-if="review">
      <section v-if="narrative && !packageName" class="review-page__overview">
        <div class="review-page__overview-head">
          <h2>{{ narrative.title }}</h2>
          <v-btn
            size="small"
            variant="tonal"
            :prepend-icon="copied ? 'mdi-check' : 'mdi-content-copy'"
            data-test="copy-for-pr"
            @click="copyForPullRequest"
          >
            {{ copied ? "Copied" : "Copy for PR" }}
          </v-btn>
        </div>
        <ReviewMarkdown :source="narrative.overview" />
        <p v-if="questionCounts.total" class="review-page__questions text-body-2" data-test="question-counts">
          <v-icon icon="mdi-help-circle-outline" size="16" />
          {{ questionCounts.total }} question{{ questionCounts.total === 1 ? "" : "s" }}:
          {{ questionCounts.summary }}
        </p>
      </section>
      <v-tabs v-if="!packageName" v-model="tab" density="compact" class="mb-3">
        <v-tab value="features">Features <span class="text-caption ms-1">{{ narrative?.bundles.length ?? 0 }}</span></v-tab>
        <v-tab value="packages">Packages <span class="text-caption ms-1">{{ review.packages.length }}</span></v-tab>
      </v-tabs>
      <ReviewPackageView
        v-if="packageName"
        :key="packageName"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :base="review.base.hash"
        :head="review.head.hash"
        :package-name="packageName"
        :row="review.packages.find((p) => p.package_name === packageName) ?? null"
        :focus-item="focusItem"
        @back="selectPackage(null)"
      />
      <template v-else-if="tab === 'features'">
        <p v-if="!narrative" class="text-body-2 text-medium-emphasis">
          No narrative yet. The branch's author writes one with <code>saf-dev-site review narrative</code> (or
          <code>PUT /api/review/narrative</code>): an overview, then features, fixes and refactorings that claim commits.
        </p>
        <ReviewBundleCard
          v-for="b in bundles"
          :key="b.slug"
          :bundle="b"
          :subdomain="subdomain"
          :base-ref="baseRef"
          :head-ref="headRef"
          :base="review.base.hash"
          :head="review.head.hash"
        />
      </template>
      <template v-else>
        <section class="review-page__block">
          <ReviewSummaryTable :packages="review.packages" @select="selectPackage" />
        </section>
        <section class="review-page__block">
          <h2>Distribution</h2>
          <ReviewDistribution :distribution="review.distribution" @select="selectPackage" />
        </section>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ReviewCounts from "../components/review/ReviewCounts.vue";
import ReviewSummaryTable from "../components/review/ReviewSummaryTable.vue";
import ReviewDistribution from "../components/review/ReviewDistribution.vue";
import ReviewPackageView from "../components/review/ReviewPackageView.vue";
import ReviewBundleCard from "../components/review/ReviewBundleCard.vue";
import ReviewMarkdown from "../components/review/ReviewMarkdown.vue";
import { fetchReviewExport, useBranchReview, useReviewNarrative } from "../requests/queries.ts";
import {
  COMMIT_CONTEXT_KEY,
  buildCommitContext,
  type ReviewBundle,
  type ReviewChangeCounts,
} from "../review-format.ts";

/**
 * Branch review: what a branch changed since its fork point, from packages
 * down to public interfaces, data models, internals and raw code. State
 * lives in the URL (`base`, `head`, `package`, `item`) so any level links.
 */
const props = withDefaults(defineProps<{ subdomain?: string; defaultBase?: string }>(), { subdomain: "", defaultBase: "main" });

const route = useRoute();
const router = useRouter();
const q = (k: string) => (typeof route.query[k] === "string" ? (route.query[k] as string) : null);
const baseRef = computed(() => q("base") ?? props.defaultBase);
const headRef = computed(() => q("head") ?? "HEAD");
const packageName = computed(() => q("package"));
const focusItem = computed(() => q("item"));

const baseInput = ref(baseRef.value);
const headInput = ref(headRef.value);
watch(baseRef, (v) => (baseInput.value = v));
watch(headRef, (v) => (headInput.value = v));

const query = useBranchReview(props.subdomain, baseRef, headRef);
const review = computed(() => query.data.value?.review ?? null);
const narrativeQuery = useReviewNarrative(props.subdomain, baseRef, headRef);
const narrative = computed(() => narrativeQuery.data.value?.narrative ?? null);
// The review as a PR description (what `saf-dev-site review export` prints), on the clipboard.
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
async function copyForPullRequest() {
  if (!narrative.value || typeof navigator.clipboard?.writeText !== "function") return;
  await navigator.clipboard.writeText(await fetchReviewExport(props.subdomain, baseRef.value, headRef.value));
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => (copied.value = false), 2000);
}
/** How the narrative's questions stand, for the overview: "2 unanswered, 1 waiting on the author". */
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
  if (unassigned.length) list.push({ slug: "unassigned", kind: "chore", title: "Not in a bundle yet", summary: "", commits: unassigned, questions: [] });
  return list;
});
provide(
  COMMIT_CONTEXT_KEY,
  computed(() => buildCommitContext(review.value?.commits ?? [], narrative.value?.bundles ?? [])),
);
const tab = computed({
  get: () => q("tab") ?? (narrative.value ? "features" : "packages"),
  set: (v: string) => void setQuery({ tab: v }),
});

const totals = computed(() => {
  const sum = (key: "interface" | "data_model"): ReviewChangeCounts => {
    const t = { added: 0, changed: 0, removed: 0, moved: 0 };
    for (const p of review.value?.packages ?? []) {
      for (const k of ["added", "changed", "removed", "moved"] as const) t[k] += p.counts[key][k];
    }
    return t;
  };
  return { interface: sum("interface"), data_model: sum("data_model") };
});

function setQuery(patch: Record<string, string | null>) {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...route.query, ...patch })) if (typeof v === "string" && v) next[k] = v;
  return router.push({ path: route.path, query: next });
}
function selectPackage(name: string | null) {
  // Back to the list we came from: go back, so its scroll position comes back too.
  const back = (window.history.state as { back?: string } | null)?.back;
  if (!name && back && back.startsWith("/review") && !back.includes("package=")) {
    router.back();
    return;
  }
  // After navigating, so the list's position is saved first; a package page starts at the top.
  void setQuery({ package: name, item: null }).then(() => document.querySelector(".dev-site-main")?.scrollTo({ top: 0 }));
}
function applyRefs() {
  setQuery({ base: baseInput.value.trim() || null, head: headInput.value.trim() || null, package: null, item: null });
}
</script>

<style scoped>
.review-page {
  /* A fixed width from the viewport: in the main area's column flexbox, auto
     margins would otherwise size the page to its content, so opening an item
     with a long line widened everything. Wide content scrolls in its own box. */
  width: 100%;
  max-width: 1280px;
  box-sizing: border-box;
  min-width: 0;
  margin: 0 auto;
  padding: 20px 24px 48px;
}
.review-page__title {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.review-page__title h1 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}
.review-page__refs {
  display: flex;
  align-items: center;
  gap: 8px;
}
.review-page__ref {
  width: 180px;
}
.review-page__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin: 10px 0 16px;
  font-size: 0.875rem;
}
.review-page__overview {
  margin-bottom: 16px;
  max-width: 900px;
}
.review-page__overview-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}
.review-page__overview h2 {
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0;
}
.review-page__loading p {
  margin-top: 8px;
}
.review-page__block {
  margin-bottom: 28px;
}
.review-page__block h2 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 10px;
}
</style>
