<template>
  <v-container class="history-page">
    <header class="history-page__head">
      <h1>History</h1>
      <v-select
        v-if="repos.length > 1"
        :model-value="repo ?? OWN"
        :items="repos"
        label="Repository"
        density="compact"
        variant="outlined"
        hide-details
        class="history-page__repo"
        data-test="history-repo"
        @update:model-value="setRepo"
      />
    </header>
    <p class="text-body-2 text-medium-emphasis">Every branch that landed, newest first. Open one to see its review.</p>

    <v-progress-linear v-if="query.isPending.value" indeterminate />
    <v-alert v-else-if="query.isError.value" type="error" variant="tonal">{{ query.error.value?.message }}</v-alert>
    <template v-else>
      <p v-if="!landed.length" class="text-body-2" data-test="history-empty">Nothing has landed yet: there are no merge commits on the main branch.</p>
      <ol class="history-page__list">
        <li v-for="l in landed" :key="l.merge" class="history-page__item" data-test="landed-review">
          <div class="history-page__title">
            <router-link :to="landedReviewLink(l, repo)">{{ l.title }}</router-link>
            <span class="text-medium-emphasis">
              <template v-if="l.pull_request">#{{ l.pull_request }} · </template>{{ formatShortDateTime(l.landed_at) }}
            </span>
          </div>
          <ul class="history-page__bundles">
            <li v-for="(b, i) in l.bundles" :key="i">
              <span v-if="b.kind" class="text-medium-emphasis">{{ b.kind }}</span> {{ b.title }}
            </li>
          </ul>
          <p class="history-page__said" data-test="landed-said">{{ said(l) }}</p>
        </li>
      </ol>
      <v-btn v-if="query.data.value?.more" variant="tonal" :loading="query.isFetching.value" data-test="history-more" @click="limit += PAGE">Show more</v-btn>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { useLandedReviews } from "@saflib/dev-site-sdk/requests/review/list-landed";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import { landedReviewLink } from "../review-format.ts";

/**
 * Past reviews: the branches that landed on a repository's main branch, each
 * opening on the Review page as it was. `?repo=` names a repository other than
 * the dev site's own.
 */
const props = withDefaults(defineProps<{ subdomain?: string }>(), { subdomain: "" });

const PAGE = 30;
/** The dev site's own repository has no name in requests, and a select needs a value. */
const OWN = ".";

const route = useRoute();
const router = useRouter();
const repo = computed(() => (typeof route.query.repo === "string" && route.query.repo ? route.query.repo : null));
const limit = ref(PAGE);
watch(repo, () => (limit.value = PAGE));

const query = useLandedReviews(props.subdomain, repo, limit);
const landed = computed(() => query.data.value?.landed ?? []);
const repos = computed(() => [{ value: OWN, title: "This repository" }, ...(query.data.value?.repos ?? []).map((name) => ({ value: name, title: name.replace(/^@/, "") }))]);
const setRepo = (name: string) => void router.push({ path: route.path, query: name === OWN ? {} : { repo: name } });

/** What was kept of its review: "Approved · 2 questions · 1 comment". */
function said(l: DevSiteResponseBody["listLandedReviews"][200]["landed"][number]): string {
  if (!l.saved) return "No review notes kept, only its commits";
  const count = (n: number, what: string) => (n ? [`${n} ${what}${n === 1 ? "" : "s"}`] : []);
  return [l.approved_at ? "Approved" : "No approval recorded", ...count(l.questions, "question"), ...count(l.comments, "comment")].join(" · ");
}
</script>

<style scoped>
.history-page {
  max-width: 900px;
}
.history-page__head {
  display: flex;
  align-items: center;
  gap: 24px;
}
.history-page__head h1 {
  font-size: 1.5rem;
  font-weight: 600;
}
.history-page__repo {
  max-width: 260px;
}
.history-page__list {
  list-style: none;
  padding: 0;
  margin: 16px 0;
}
.history-page__item {
  padding: 12px 0;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.history-page__title {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  font-size: 0.9rem;
}
.history-page__title a {
  font-size: 1rem;
  font-weight: 600;
}
.history-page__bundles {
  margin: 4px 0;
  padding-left: 20px;
  font-size: 0.9rem;
}
.history-page__said {
  margin: 0;
  font-size: 0.8rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
