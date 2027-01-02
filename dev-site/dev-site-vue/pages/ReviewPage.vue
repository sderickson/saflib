<template>
  <div class="review-page">
    <header class="review-page__head">
      <div class="review-page__title">
        <h1>Review</h1>
        <button v-if="keysActive" type="button" class="review-page__keys-hint" data-test="keys-hint" @click="cursor.helpOpen.value = true">
          <kbd>?</kbd> keyboard shortcuts
        </button>
        <router-link v-if="ownNarrative.data.value?.narrative?.landed" :to="{ path: '/history', query: product ? { repo: product } : {} }" data-test="to-history">All past reviews</router-link>
        <form v-else class="review-page__refs" @submit.prevent="applyRefs">
          <v-text-field v-model="headInput" density="compact" variant="outlined" hide-details label="Branch" class="review-page__ref" />
          <span class="text-medium-emphasis">since its fork from</span>
          <v-text-field v-model="baseInput" density="compact" variant="outlined" hide-details label="Base" :placeholder="review?.base.ref" persistent-placeholder class="review-page__ref" />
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

    <ReviewJobBar :subdomain="subdomain" :repo="product" :head-ref="headRef" :narrative="ownNarrative.data.value?.narrative ?? null" />

    <div v-if="query.isPending.value" class="review-page__loading">
      <v-progress-linear indeterminate />
      <p class="text-body-2 text-medium-emphasis">Building the review (the first build for a branch parses changed files; later ones are cached)…</p>
    </div>
    <v-alert v-else-if="query.isError.value" type="error" variant="tonal">{{ query.error.value?.message }}</v-alert>

    <template v-else-if="review">
      <v-tabs v-if="!packageName" v-model="tab" density="compact" class="mb-3">
        <v-tab value="features">Features</v-tab>
        <v-tab value="packages">Packages <span class="text-caption ms-1">{{ review.packages.length }}</span></v-tab>
      </v-tabs>
      <div v-if="submodules.length && (tab === 'packages' || packageName)" class="review-page__repos">
        <v-btn-toggle :model-value="repo === product ? '.' : repo" density="compact" variant="outlined" divided mandatory @update:model-value="setRepo">
          <v-btn value="." size="small">This repository</v-btn>
          <v-btn v-for="s in submodules" :key="s" :value="s" size="small">{{ s }}</v-btn>
        </v-btn-toggle>
      </div>
      <ReviewPackageView
        v-if="packageName"
        :key="`${repo ?? '.'}:${packageName}`"
        :subdomain="subdomain"
        :base-ref="baseRef"
        :head-ref="headRef"
        :base="review.base.hash"
        :head="review.head.hash"
        :package-name="packageName"
        :repo="repo"
        :row="review.packages.find((p) => p.package_name === packageName) ?? null"
        :focus-item="focusItem"
        @back="selectPackage(null)"
      />
      <template v-else-if="tab === 'features'">
        <ReviewRepoSection :key="`${product} ${headRef}`" :repo="product" main :subdomain="subdomain" :base-ref="baseRef" :head-ref="headRef" />
        <ReviewRepoSection
          v-for="s in submodules"
          :key="s"
          :repo="s"
          :subdomain="subdomain"
          base-ref=""
          :head-ref="headRef"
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
    <v-dialog v-model="cursor.helpOpen.value" max-width="560">
      <v-card data-test="keys-help">
        <v-card-title>Keyboard shortcuts</v-card-title>
        <v-card-text>
          <table class="review-page__keys">
            <tr v-for="[keys, what] in REVIEW_KEYS" :key="keys">
              <td><kbd>{{ keys }}</kbd></td>
              <td>{{ what }}</td>
            </tr>
          </table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ReviewCounts from "../components/review/ReviewCounts.vue";
import ReviewSummaryTable from "../components/review/ReviewSummaryTable.vue";
import ReviewDistribution from "../components/review/ReviewDistribution.vue";
import ReviewPackageView from "../components/review/ReviewPackageView.vue";
import ReviewJobBar from "../components/review/ReviewJobBar.vue";
import ReviewRepoSection from "../components/review/ReviewRepoSection.vue";
import { useBranchReview } from "@saflib/dev-site-sdk/requests/review/get";
import { useReviewNarrative } from "@saflib/dev-site-sdk/requests/review/narrative";
import { COMMIT_CONTEXT_KEY, REVIEW_REPO_KEY, buildCommitContext, type ReviewChangeCounts } from "../review-format.ts";
import { createReviewCursor, REVIEW_CURSOR_KEY, REVIEW_KEYS } from "../review-cursor.ts";

/**
 * Branch review: what a branch changed since its fork point, from packages
 * down to public interfaces, data models, internals and raw code, for this
 * repository and any submodule whose branch has a narrative (a product and
 * its saflib, side by side). `repo=@shop` is about a product instead of the
 * dev site's own repository. State lives in the URL (`base`, `head`,
 * `repo`, `package`, `item`) so any level links. On the Features tab the
 * keyboard walks and marks the cards (see review-cursor.ts; `?` lists the
 * keys), and the hash holds the card the cursor is on.
 */
const props = withDefaults(defineProps<{ subdomain?: string }>(), { subdomain: "" });

const route = useRoute();
const router = useRouter();
const q = (k: string) => (typeof route.query[k] === "string" ? (route.query[k] as string) : null);
/** Blank: the server picks (the narrative's base, or the repository's main branch). */
const baseRef = computed(() => q("base") ?? "");
const headRef = computed(() => q("head") ?? "HEAD");
/** The repository the Packages tab and package view are about: a submodule, a product (`@shop`) or its submodule (null: the dev site's own). */
const repo = computed(() => q("repo"));
/**
 * The repository the page is about, when it isn't the dev site's own: a product,
 * or, when the head is a commit rather than a branch, whichever one has it.
 */
const product = computed(() => {
  if (/^[0-9a-f]{40}$/.test(headRef.value)) return repo.value;
  return repo.value?.startsWith("@") ? repo.value.split("/")[0]! : null;
});
const packageName = computed(() => q("package"));
const focusItem = computed(() => q("item"));

const baseInput = ref(baseRef.value);
const headInput = ref(headRef.value);
watch(baseRef, (v) => (baseInput.value = v));
watch(headRef, (v) => (headInput.value = v));

const query = useBranchReview(props.subdomain, baseRef, headRef, repo);
const review = computed(() => query.data.value?.review ?? null);
// This repository's narrative says which submodules there are; the package view needs its commit subjects.
const ownNarrative = useReviewNarrative(props.subdomain, baseRef, headRef, product);
const submodules = computed(() => ownNarrative.data.value?.submodules ?? []);
const repoNarrative = useReviewNarrative(props.subdomain, baseRef, headRef, repo);
provide(REVIEW_REPO_KEY, repo);
provide(
  COMMIT_CONTEXT_KEY,
  computed(() => buildCommitContext(review.value?.commits ?? [], repoNarrative.data.value?.narrative?.bundles ?? [])),
);
const tab = computed({
  get: () => q("tab") ?? "features",
  set: (v: string) => void setQuery({ tab: v }),
});

const cursor = createReviewCursor();
provide(REVIEW_CURSOR_KEY, cursor);
/** The keys walk the Features tab's cards. */
const keysActive = computed(() => tab.value === "features" && !packageName.value);
function onKeydown(e: KeyboardEvent) {
  if (keysActive.value && cursor.onKey(e)) e.preventDefault();
}
onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
function setRepo(v: string | null) {
  void setQuery({ repo: v === "." ? product.value : v, package: null, item: null });
}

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
.review-page__keys-hint {
  background: none;
  border: none;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-page__keys {
  border-collapse: collapse;
  font-size: 0.88rem;
}
.review-page__keys td {
  padding: 4px 12px 4px 0;
  vertical-align: top;
}
kbd {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8em;
  padding: 1px 5px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-bottom-width: 2px;
  border-radius: 4px;
  white-space: nowrap;
}
.review-page {
  /* A fixed width from the viewport: in the main area's column flexbox, auto
     margins would otherwise size the page to its content, so opening an item
     with a long line widened everything. Wide content scrolls in its own box. */
  width: 100%;
  max-width: 1680px;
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
.review-page__repos {
  margin-bottom: 12px;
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
