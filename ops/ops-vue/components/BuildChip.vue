<template>
  <v-tooltip location="bottom">
    <template #activator="{ props: tooltipProps }">
      <v-chip
        v-bind="tooltipProps"
        size="small"
        variant="tonal"
        :href="build.root.href"
        :target="build.root.href ? '_blank' : undefined"
        :rel="build.root.href ? 'noopener noreferrer' : undefined"
        data-test="build-chip"
      >
        {{ deployment }} ·
        <code class="ms-1">{{ build.root.shortSha }}</code>
      </v-chip>
    </template>
    <div class="text-caption">
      <div class="font-weight-medium">{{ t(strings.tooltip) }}</div>
      <div v-for="c in [build.root, build.saflib]" :key="c.label">
        {{ c.label }}: <code>{{ c.shortSha }}</code>
      </div>
    </div>
  </v-tooltip>
</template>

<script setup lang="ts">
/**
 * Which build is running: the deployment ("prod", "dev", or its name) and the
 * product's commit, linking to that commit; the tooltip adds saflib's commit.
 * Put it in the admin layout's app bar so anyone looking at the admin knows
 * what's deployed. Commit info comes from the build (`getGitHashes`), so it
 * reads "unknown" in a dev server that wasn't built with it.
 */
import { useReverseT } from "#i18n.ts";
import { computed } from "vue";
import { build_chip as strings } from "#internal/components/BuildChip.strings.ts";
import { getBuildCommits, getDeploymentLabel } from "#internal/components/build-info.ts";
import type { BuildRepoUrls } from "#types/build-repos.ts";

const { t } = useReverseT();

const props = defineProps<{
  /** Where each repo's commits live, for the links; saflib defaults to its public repo. */
  repos?: BuildRepoUrls;
}>();

const build = computed(() => getBuildCommits(props.repos));
const deployment = getDeploymentLabel();
</script>
