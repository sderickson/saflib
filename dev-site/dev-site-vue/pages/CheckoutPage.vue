<template>
  <div
    class="checkout-page"
    :class="{ 'checkout-page--reflection-sheet': isReflectionSheet }"
  >
    <div v-if="isReflectionSheet" class="reflection-banner">
      <v-icon icon="mdi-history" size="18" class="mr-2" />
      <span class="reflection-banner__text"
        >Reflection — what this workflow run actually changed</span
      >
      <v-spacer />
      <v-btn
        variant="text"
        size="small"
        prepend-icon="mdi-close"
        @click="closeReflectionSheet"
      >
        Close
      </v-btn>
    </div>
    <v-progress-linear
      v-if="isLoading"
      indeterminate
      class="checkout-progress"
    />
    <v-alert v-if="error" type="error" density="compact" class="ma-2">
      {{ error.message }}
    </v-alert>
    <v-alert v-if="scanError" type="error" density="compact" class="ma-2">
      Scan failed: {{ scanError.message }}
    </v-alert>

    <template v-if="checkout">
      <div class="checkout-strip">
        <code class="checkout-strip__hash">{{ shortHash(checkout.hash) }}</code>
        <span class="checkout-strip__msg" :title="checkout.message">{{
          firstLine(checkout.message)
        }}</span>
        <span class="checkout-strip__date">{{
          formatDateTime(checkout.authored_at)
        }}</span>
        <v-chip
          size="x-small"
          variant="tonal"
          :color="checkout.analyzed ? 'success' : 'warning'"
          class="checkout-strip__chip"
        >
          {{ checkout.analyzed ? "analyzed" : "not analyzed" }}
        </v-chip>
        <v-switch
          :model-value="compareMode"
          hide-details
          density="compact"
          color="primary"
          class="checkout-strip__compare"
          label="Compare"
          @update:model-value="toggleCompare"
        />
        <v-select
          v-if="compareMode"
          :model-value="compare_ref"
          :items="checkout.compare_candidates"
          density="compact"
          hide-details
          variant="outlined"
          class="checkout-strip__ref"
          @update:model-value="setCompareRef"
        />
        <v-chip
          v-if="compareMode && checkout.compare"
          size="x-small"
          variant="tonal"
          :color="checkout.compare.merge_base_analyzed ? 'success' : 'warning'"
          class="checkout-strip__chip"
        >
          fork {{ shortHash(checkout.compare.merge_base_hash) }}
          ·
          {{
            checkout.compare.merge_base_analyzed ? "analyzed" : "not analyzed"
          }}
        </v-chip>
        <v-btn
          v-if="github_repo && githubCompareHref"
          size="small"
          variant="text"
          :href="githubCompareHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          Changes on GitHub
        </v-btn>
        <v-btn
          v-if="
            compareMode &&
            checkout.compare &&
            !checkout.compare.merge_base_analyzed
          "
          color="primary"
          size="small"
          variant="flat"
          :loading="isScanning"
          :disabled="isScanning"
          @click="scanForkPoint"
        >
          Scan fork point
        </v-btn>
      </div>

      <div
        v-if="checkout.analyzed && isEmptyCompare"
        class="checkout-unscanned"
      >
        <p class="checkout-unscanned__title">Nothing unique on this checkout</p>
        <p class="checkout-unscanned__body">
          HEAD is the fork point of
          <code>{{ checkout.compare?.against_ref }}</code>
          — there are no commits unique to this branch to compare.
        </p>
      </div>

      <div v-else-if="checkout.analyzed" class="checkout-body">
        <ResizableColumns
          storage-key="dev-site.checkout.packagesWidth"
          :default-left="200"
          :min-left="140"
          :max-left="360"
        >
          <template #left>
            <div class="checkout-col checkout-col--packages">
              <v-btn
                v-if="showPackageMapButton"
                block
                size="small"
                variant="tonal"
                prepend-icon="mdi-graph-outline"
                class="mb-2"
                :loading="isLoadingPackageMap"
                @click="packageMapOpen = true"
              >
                Package map
              </v-btn>
              <v-alert
                v-if="
                  compareMode &&
                  checkout.compare &&
                  !checkout.compare.merge_base_analyzed
                "
                type="info"
                density="compact"
                variant="tonal"
                class="mb-2"
              >
                Scan the fork point
                <code>{{ shortHash(checkout.compare.merge_base_hash) }}</code>
                ({{ firstLine(checkout.compare.merge_base_message) }}) to filter
                this tree to added, removed, and modified packages.
              </v-alert>
              <v-progress-linear
                v-if="isLoadingDiff"
                indeterminate
                class="mb-2"
              />
              <PackageDirTree
                :nodes="dirTree"
                :selected-package-name="selectedPackageName"
                :dir-focus-enabled="compareReady"
                :focused-dir-path="treeCompareDirPath"
                @select="selectPackage"
                @focus-dir="onTreeFocusDir"
              />
            </div>
          </template>
          <template #right>
            <div class="checkout-col checkout-col--package">
              <template v-if="selectedPkg">
                <header class="pkg-head">
                  <v-icon
                    size="small"
                    :icon="packageKindIcon(selectedPkg.kind)"
                    :title="selectedPkg.kind"
                  />
                  <span
                    class="pkg-head__name"
                    :title="selectedPkg.package_name"
                  >
                    {{ selectedPkg.package_name }}
                  </span>
                  <span
                    v-if="locDeltaText"
                    class="pkg-head__delta"
                    :title="'Source/test LOC vs fork point'"
                  >
                    {{ locDeltaText }}
                  </span>
                  <ChangeChip :change="selectedPkg.change" />
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="packageSizeColor(selectedPkg.size)"
                    :title="`Size: ${PACKAGE_SIZE_LABELS[selectedPkg.size]}`"
                  >
                    {{ selectedPkg.size }}
                  </v-chip>
                  <span
                    class="pkg-head__meta"
                    :title="`${selectedPkg.source_lines}/${selectedPkg.test_lines} LOC`"
                  >
                    {{
                      formatLocPair(
                        selectedPkg.source_lines,
                        selectedPkg.test_lines,
                      )
                    }}
                    LOC ·
                    <code>{{ selectedPkg.directory || "." }}</code>
                  </span>
                  <v-spacer />
                  <v-btn
                    v-if="drizzleWorkflowHref"
                    size="small"
                    variant="tonal"
                    color="primary"
                    prepend-icon="mdi-database-plus"
                    :to="drizzleWorkflowHref"
                  >
                    Add query
                  </v-btn>
                </header>
                <p
                  v-if="packageDescription"
                  class="pkg-desc"
                  :title="packageDescription"
                >
                  {{ packageDescription }}
                </p>

                <v-tabs
                  v-if="showPkgTabs"
                  :model-value="tab"
                  density="compact"
                  class="pkg-tabs"
                  @update:model-value="setTab"
                >
                  <v-tab value="spec">Spec</v-tab>
                  <v-tab v-if="showDiffTab" value="diff">Diff</v-tab>
                  <v-tab v-if="showDocsTab" value="docs">Docs</v-tab>
                  <v-tab v-if="showSecretsTab" value="secrets">Secrets</v-tab>
                  <v-tab v-if="showIssuesTab" value="issues">
                    Issues
                    <v-chip
                      class="ml-2"
                      size="x-small"
                      color="warning"
                      variant="flat"
                    >
                      {{ issueCount }}
                    </v-chip>
                  </v-tab>
                </v-tabs>

                <div class="pkg-pane">
                  <PackageDbSpecPane
                    v-if="tab === 'spec' && selectedPkg.kind === 'db'"
                    :subdomain="subdomain"
                    :commit-hash="checkout.hash"
                    :compare-from-hash="compareFromHash"
                    :path-renames="pathRenames"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    :scope="specScope"
                    @update:scope="setSpecScope"
                    @open-diff="goDiffTab"
                  />
                  <PackageSpecRoutesPane
                    v-else-if="tab === 'spec' && selectedPkg.kind === 'spec'"
                    :subdomain="subdomain"
                    :commit-hash="checkout.hash"
                    :compare-from-hash="compareFromHash"
                    :path-renames="pathRenames"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    @open-diff="goDiffTab"
                  />
                  <PackageHttpPane
                    v-else-if="tab === 'spec' && selectedPkg.kind === 'http'"
                    :subdomain="subdomain"
                    :commit-hash="checkout.hash"
                    :compare-from-hash="compareFromHash"
                    :path-renames="pathRenames"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    :scope="specScope"
                    @update:scope="setSpecScope"
                    @open-diff="goDiffTab"
                  />
                  <PackageSdkPane
                    v-else-if="tab === 'spec' && selectedPkg.kind === 'sdk'"
                    :subdomain="subdomain"
                    :commit-hash="checkout.hash"
                    :compare-from-hash="compareFromHash"
                    :path-renames="pathRenames"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    :scope="specScope"
                    @update:scope="setSpecScope"
                    @open-diff="goDiffTab"
                  />
                  <PackageSpecPane
                    v-else-if="tab === 'spec'"
                    :subdomain="subdomain"
                    :commit-hash="checkout.hash"
                    :compare-from-hash="compareFromHash"
                    :path-renames="pathRenames"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    :scope="specScope"
                    @update:scope="setSpecScope"
                    @open-diff="goDiffTab"
                  />
                  <PackageDiffPane
                    v-else-if="
                      tab === 'diff' && compareFromHash && scopedGitDiffCommand
                    "
                    :subdomain="subdomain"
                    :base-ref="compareFromHash"
                    :head-ref="effectiveGithubRef"
                    :path-prefix="compareFocusPathPrefix"
                    :command="scopedGitDiffCommand"
                    :github-repo="github_repo"
                  />
                  <PackageDocsPane
                    v-else-if="tab === 'docs'"
                    ref="docsPane"
                    :subdomain="subdomain"
                    :commit-hash="paneCommitHash"
                    :package-directory="selectedPkg.directory"
                    :package-name="selectedPkg.package_name"
                    :product-root="checkout.product_root"
                    :packages="checkout.packages"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                    @navigate-package="onDocNavigatePackage"
                  />
                  <PackageSecretsPane
                    v-else-if="tab === 'secrets'"
                    :subdomain="subdomain"
                    :commit-hash="paneCommitHash"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                  />
                  <PackageIssuesPane
                    v-else-if="tab === 'issues'"
                    :subdomain="subdomain"
                    :commit-hash="paneCommitHash"
                    :package-name="selectedPkg.package_name"
                    :package-directory="selectedPkg.directory"
                    :product-root="checkout.product_root"
                    :github-repo="github_repo"
                    :github-ref="sourceGithubRef"
                  />
                </div>
              </template>
              <p
                v-else-if="compareReady && !visibleRows.length"
                class="text-body-2 text-medium-emphasis pa-3"
              >
                No package changes versus the fork point.
              </p>
              <p v-else class="text-body-2 text-medium-emphasis pa-3">
                Select a package.
              </p>
            </div>
          </template>
        </ResizableColumns>
        <PackageMapDialog
          v-model="packageMapOpen"
          :head="headGraph?.package_graph"
          :base="compareMode ? baseGraph?.package_graph : undefined"
          :loading="isLoadingPackageMap"
          :initial-package="selectedPackageName"
          @open-package="selectPackage"
        />
      </div>

      <ScanCommitPanel
        v-else
        :subdomain="subdomain"
        :commit-hash="checkout.hash"
        :requested="isScanning && scanTarget === checkout.hash"
        @scan="scanThisCommit"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCheckout } from "@saflib/dev-site-sdk/requests/checkout/get";
import { useCommitDiff } from "@saflib/dev-site-sdk/requests/commits/diff";
import { usePackageGraph } from "@saflib/dev-site-sdk/requests/commits/package-graph";
import { useCommitPackage } from "@saflib/dev-site-sdk/requests/commits/package";
import { useRepoFile } from "@saflib/dev-site-sdk/requests/repo/file";
import { useRepoFiles } from "@saflib/dev-site-sdk/requests/repo/files";
import { useScan } from "@saflib/dev-site-sdk/requests/scan/execute";
import { classifyPackageKind } from "../package-kind";
import { buildPackageDirTree, packageKindIcon } from "../package-dir-tree";
import {
  classifyPackageSize,
  PACKAGE_SIZE_LABELS,
  packageSizeColor,
} from "../package-size";
import { parsePackageDescription } from "../scope-docs";
import { collectPackageIssues } from "../package-issues";
import { toPackageDetailForIssues } from "../wire-maps";
import { joinRepoRelativePath, repoPathPrefix } from "../repo-paths";
import { formatGitDiffCompareCommand } from "../compare-git-diff.ts";
import { formatLocChangePair, formatLocPair } from "../format-loc";
import type { TestScope } from "../test-tree";
import { toModuleStem } from "../test-tree";
import {
  filterPackageDirTree,
  packageChangesFromDiff,
  type ChangeKind,
} from "../package-change-overlay";
import PackageDirTree from "../components/PackageDirTree.vue";
import ScanCommitPanel from "../components/ScanCommitPanel.vue";
import PackageDocsPane from "../components/PackageDocsPane.vue";
import PackageSecretsPane from "../components/PackageSecretsPane.vue";
import PackageSpecPane from "../components/PackageSpecPane.vue";
import PackageDbSpecPane from "../components/PackageDbSpecPane.vue";
import PackageSpecRoutesPane from "../components/PackageSpecRoutesPane.vue";
import PackageHttpPane from "../components/PackageHttpPane.vue";
import PackageSdkPane from "../components/PackageSdkPane.vue";
import PackageIssuesPane from "../components/PackageIssuesPane.vue";
import PackageDiffPane from "../components/PackageDiffPane.vue";
import ResizableColumns from "../components/ResizableColumns.vue";
import ChangeChip from "../components/ChangeChip.vue";
import PackageMapDialog from "../components/PackageMapDialog.vue";
import { mergePackageGraphs } from "../package-graph-layout.ts";
import { githubCompareUrl, resolveGithubSourceRef } from "../source-links";

const props = withDefaults(
  defineProps<{
    subdomain: string;
    hubPath?: string;
    githubRepo?: string;
    githubRef?: string;
    localRepoRoot?: string;
  }>(),
  {
    hubPath: "/",
    githubRef: "main",
  },
);

const route = useRoute();
const router = useRouter();

/**
 * Arrived here via a workflow run's "Reflection" button (see
 * `RunView.vue`'s `openReflection`) rather than the normal Checkout nav —
 * shown as a full-screen sheet (see this component's own
 * `--reflection-sheet` styling) with a banner explaining what's being
 * shown and a way back, instead of just looking like ordinary browsing.
 */
const isReflectionSheet = computed(() => Boolean(route.query.reflection));

function closeReflectionSheet() {
  router.back();
}

const docsPane = ref<{ openDoc: (path: string) => void } | null>(null);

const compare_ref = computed(() => {
  const q = route.query.compare;
  return typeof q === "string" && q ? q : undefined;
});
const compareMode = computed(() => Boolean(compare_ref.value));

/** Pinned head commit (a reflected run's `completion_hash`); HEAD when unset. */
const head_ref = computed(() => {
  const q = route.query.head;
  return typeof q === "string" && q ? q : undefined;
});

const {
  data: checkout,
  isLoading,
  error,
} = useCheckout(props.subdomain, compare_ref, head_ref);

/** Prefer server-configured repo (matches analyzed git root); router prop is fallback. */
const github_repo = computed(
  () => checkout.value?.github_repo ?? props.githubRepo,
);

// Scans run as background jobs; the app bar shows their progress. When ours
// finishes, `useScan` refreshes the checkout query.
const { scan, isScanning, error: scanError } = useScan(props.subdomain);

const compareReady = computed(() => {
  const c = checkout.value;
  return Boolean(
    compareMode.value &&
    c?.analyzed &&
    c.compare?.merge_base_analyzed &&
    c.compare.merge_base_hash !== c.hash,
  );
});

const isEmptyCompare = computed(() => {
  const c = checkout.value;
  return Boolean(
    compareMode.value && c?.compare && c.compare.merge_base_hash === c.hash,
  );
});

const compareFromHash = computed(() =>
  compareReady.value ? checkout.value?.compare?.merge_base_hash : undefined,
);

const effectiveGithubRef = computed(() =>
  resolveGithubSourceRef({
    branch: checkout.value?.branch,
    commit_hash: checkout.value?.hash,
    fallbackRef: props.githubRef,
  }),
);

/**
 * Pane file links open on GitHub at the exact commit being observed (not the
 * fork point, and not a branch name that may have moved). IDE links are not
 * offered here: the server's repo root is a container path in docker.
 */
const sourceGithubRef = computed(
  () => checkout.value?.hash ?? effectiveGithubRef.value,
);

const githubCompareRefs = computed(() => {
  if (!github_repo.value || !compareMode.value) {
    return undefined;
  }
  const c = checkout.value;
  const base = c?.compare?.merge_base_hash;
  const head = effectiveGithubRef.value;
  if (!c?.hash || !base || base === c.hash) {
    return undefined;
  }
  return { base, head };
});

const githubCompareHref = computed(() => {
  const refs = githubCompareRefs.value;
  if (!refs || !github_repo.value) return undefined;
  return githubCompareUrl(github_repo.value, refs.base, refs.head);
});

const pathRenames = computed(() => checkout.value?.compare?.renames ?? []);

const { data: diffData, isLoading: isLoadingDiff } = useCommitDiff(
  props.subdomain,
  () =>
    compareReady.value ? (checkout.value?.compare?.merge_base_hash ?? "") : "",
  () => (compareReady.value ? (checkout.value?.hash ?? "") : ""),
);

const changeByPackage = computed((): Record<string, ChangeKind> => {
  const diff = diffData.value?.commit_diff;
  if (!compareReady.value || !diff) return {};
  return packageChangesFromDiff(diff);
});

const mapPackageRow = (
  p: {
    package_name: string;
    directory: string;
    kind?: string;
    source_lines: number;
    test_lines: number;
    test_files: number;
    debt_count?: number;
    issue_counts_by_kind?: {
      "dead-code": number;
      "oversized-file": number;
      "package-layout": number;
    };
    source_files?: number;
    prod_lines?: number;
    dependencies?: string[];
  },
  change?: ChangeKind,
  locDelta?: { source: number; test: number },
) => ({
  ...p,
  kind: classifyPackageKind(p.kind),
  size: classifyPackageSize({
    source_lines: p.source_lines,
    test_files: p.test_files,
  }),
  change,
  locDelta,
});

const headRows = computed(() =>
  (checkout.value?.packages ?? []).map((p) => mapPackageRow(p)),
);

const visibleRows = computed(() => {
  if (!compareReady.value) return headRows.value;
  const changes = changeByPackage.value;
  const byName = new Map(headRows.value.map((p) => [p.package_name, p]));
  const removed = diffData.value?.commit_diff?.package_metrics.removed ?? [];
  const changed = diffData.value?.commit_diff?.package_metrics.changed ?? [];
  const rows = [];
  for (const [name, change] of Object.entries(changes)) {
    const head = byName.get(name);
    const gone = removed.find((p) => p.package_name === name);
    const src = head ?? gone;
    if (!src) continue;
    let locDelta: { source: number; test: number } | undefined;
    if (change === "added") {
      locDelta = { source: src.source_lines, test: src.test_lines };
    } else if (change === "removed") {
      locDelta = { source: -src.source_lines, test: -src.test_lines };
    } else {
      const pair = changed.find((c) => c.after.package_name === name);
      locDelta = pair
        ? {
            source: pair.after.source_lines - pair.before.source_lines,
            test: pair.after.test_lines - pair.before.test_lines,
          }
        : { source: 0, test: 0 };
    }
    rows.push(mapPackageRow(src, change, locDelta));
  }
  return rows.sort((a, b) => a.directory.localeCompare(b.directory));
});

const dirTree = computed(() => {
  const tree = buildPackageDirTree(visibleRows.value);
  if (!compareReady.value) return tree;
  return filterPackageDirTree(tree, changeByPackage.value);
});

const selectedPackageName = computed(() => {
  const q = route.query.package;
  return typeof q === "string" ? q : "";
});

const selectedPkg = computed(() =>
  visibleRows.value.find((p) => p.package_name === selectedPackageName.value),
);

/** Package-tree directory focus (repo-relative compare path is derived from this). */
const treeCompareDirPath = ref<string | undefined>(undefined);

watch(selectedPackageName, () => {
  treeCompareDirPath.value = undefined;
});

watch(
  () => [route.query.file, route.query.dir] as const,
  () => {
    treeCompareDirPath.value = undefined;
  },
);

const compareFocusPathPrefix = computed(() => {
  const pkg = selectedPkg.value;
  if (!pkg) return undefined;
  const productRoot = checkout.value?.product_root ?? "";

  if (treeCompareDirPath.value) {
    return repoPathPrefix(productRoot, treeCompareDirPath.value);
  }

  const root = repoPathPrefix(productRoot, pkg.directory);
  const file = route.query.file;
  if (typeof file === "string" && file) {
    return joinRepoRelativePath(root, file);
  }
  const dir = route.query.dir;
  if (typeof dir === "string" && dir) {
    return joinRepoRelativePath(root, dir);
  }
  return root || undefined;
});

const scopedGitDiffCommand = computed(() => {
  const base = compareFromHash.value;
  if (!compareReady.value || !base) return undefined;
  return formatGitDiffCompareCommand({
    baseRef: base,
    headRef: effectiveGithubRef.value,
    pathPrefix: compareFocusPathPrefix.value,
  });
});

function onTreeFocusDir(packageDirectoryRelativePath: string) {
  treeCompareDirPath.value = packageDirectoryRelativePath;
}

const locDeltaText = computed(() => {
  const d = selectedPkg.value?.locDelta;
  if (!d || (d.source === 0 && d.test === 0)) return "";
  return `${formatLocChangePair(d.source, d.test)} LOC`;
});

/**
 * Packages built on `@saflib/drizzle` can use `drizzle/add-query` (see
 * `@saflib/drizzle-workflows`) to scaffold a new query — link to the
 * Workflows page pre-filled with that workflow and this package's cwd, so
 * saving the form there creates a `cd` + `call-workflow` plan for it.
 */
const drizzleWorkflowHref = computed(() => {
  const pkg = selectedPkg.value;
  if (!pkg?.dependencies?.includes("@saflib/drizzle")) return undefined;
  return {
    path: "/plans",
    query: {
      workflow: "drizzle/add-query",
      cwd: repoPathPrefix(checkout.value?.product_root, pkg.directory),
    },
  };
});

const paneCommitHash = computed(() => {
  if (selectedPkg.value?.change === "removed") {
    return checkout.value?.compare?.merge_base_hash ?? "";
  }
  return checkout.value?.analyzed ? checkout.value.hash : "";
});

const { data: packageDetailData } = useCommitPackage(
  props.subdomain,
  paneCommitHash,
  () => selectedPackageName.value,
);

const issueCount = computed(() => {
  const d = packageDetailData.value?.package_detail;
  const pkg = selectedPkg.value;
  if (!d || !pkg) return 0;
  return collectPackageIssues(toPackageDetailForIssues(d), {
    packageDirectory: pkg.directory,
    productRoot: checkout.value?.product_root ?? "",
  }).length;
});

type PackageTab = "spec" | "diff" | "docs" | "secrets" | "issues";

const packageRepoPrefix = computed(() => {
  const pkg = selectedPkg.value;
  if (!pkg) return "";
  return repoPathPrefix(checkout.value?.product_root ?? "", pkg.directory);
});

const packageDocsQuery = useRepoFiles(props.subdomain, () => ({
  ref: paneCommitHash.value,
  prefix: packageRepoPrefix.value || undefined,
  ext: ".md",
}));

const showDocsTab = computed(
  () =>
    Boolean(selectedPkg.value && paneCommitHash.value) &&
    !packageDocsQuery.isLoading.value &&
    (packageDocsQuery.data.value?.files?.length ?? 0) > 0,
);

const packageSecretsPath = computed(() => {
  if (!paneCommitHash.value || !packageRepoPrefix.value) return "";
  return `${packageRepoPrefix.value}/secrets.json`;
});

const packageSecretsFileQuery = useRepoFile(props.subdomain, () => ({
  ref: paneCommitHash.value,
  path: packageSecretsPath.value,
}));

const showSecretsTab = computed(() => {
  if (!selectedPkg.value || packageSecretsFileQuery.isLoading.value)
    return false;
  const content = packageSecretsFileQuery.data.value?.content;
  if (!content?.trim()) return false;
  try {
    const parsed: unknown = JSON.parse(content);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
});

const showDiffTab = computed(() => compareReady.value);
const showIssuesTab = computed(() => issueCount.value > 0);

const availableTabs = computed((): PackageTab[] => {
  const tabs: PackageTab[] = ["spec"];
  if (showDiffTab.value) tabs.push("diff");
  if (showDocsTab.value) tabs.push("docs");
  if (showSecretsTab.value) tabs.push("secrets");
  if (showIssuesTab.value) tabs.push("issues");
  return tabs;
});

const showPkgTabs = computed(() => availableTabs.value.length > 1);

const tab = computed<PackageTab>(() => {
  const t = route.query.tab;
  if (t === "diff" || t === "docs" || t === "secrets" || t === "issues")
    return t;
  return "spec";
});

watch([tab, availableTabs], () => {
  if (!availableTabs.value.includes(tab.value)) {
    replaceQuery({ tab: undefined });
  }
});

const specScope = computed<TestScope>(() => {
  const file = route.query.file;
  const dir = route.query.dir;
  if (typeof file === "string" && file) {
    return { kind: "file", localPath: toModuleStem(file) };
  }
  if (typeof dir === "string" && dir) {
    return { kind: "dir", localPath: dir };
  }
  return { kind: "all" };
});

const replaceQuery = (patch: Record<string, string | undefined>) => {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries(route.query)) {
    if (Object.prototype.hasOwnProperty.call(patch, k)) continue;
    if (typeof v === "string" && v) next[k] = v;
    else if (Array.isArray(v) && typeof v[0] === "string" && v[0]) {
      next[k] = v[0];
    }
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined && v !== "") next[k] = v;
  }
  router.replace({ query: next });
};

const setTab = (value: unknown) => {
  const next: PackageTab =
    value === "diff" ||
    value === "docs" ||
    value === "secrets" ||
    value === "issues"
      ? value
      : "spec";
  if (!availableTabs.value.includes(next)) return;
  replaceQuery({ tab: next === "spec" ? undefined : next });
};

function goDiffTab() {
  if (!showDiffTab.value) return;
  replaceQuery({ tab: "diff" });
}

const setSpecScope = (scope: TestScope) => {
  if (scope.kind === "all") {
    replaceQuery({ file: undefined, dir: undefined });
    return;
  }
  if (scope.kind === "file") {
    replaceQuery({ file: toModuleStem(scope.localPath), dir: undefined });
    return;
  }
  replaceQuery({ dir: scope.localPath, file: undefined });
};

const packageJsonPath = computed(() => {
  if (!selectedPkg.value || !paneCommitHash.value) return "";
  const prefix = repoPathPrefix(
    checkout.value?.product_root ?? "",
    selectedPkg.value.directory,
  );
  return prefix ? `${prefix}/package.json` : "package.json";
});

const { data: packageJsonFile } = useRepoFile(props.subdomain, () => ({
  ref: paneCommitHash.value,
  path: packageJsonPath.value,
}));

const packageDescription = computed(() => {
  const content = packageJsonFile.value?.content;
  if (!content) return null;
  return parsePackageDescription(content);
});

watch(
  [checkout, selectedPackageName, visibleRows, isEmptyCompare],
  () => {
    if (!checkout.value?.analyzed || isEmptyCompare.value) return;
    if (!visibleRows.value.length) return;
    if (
      selectedPackageName.value &&
      visibleRows.value.some(
        (p) => p.package_name === selectedPackageName.value,
      )
    ) {
      return;
    }
    const first = visibleRows.value[0];
    if (first) {
      replaceQuery({ package: first.package_name });
    }
  },
  { immediate: true },
);

/** Package map: the product's package graph at HEAD (and at the fork point when comparing). */
const packageMapOpen = ref(false);
const { data: headGraph, isLoading: isLoadingHeadGraph } = usePackageGraph(
  props.subdomain,
  () => checkout.value?.hash ?? "",
);
const baseGraphHash = computed(() =>
  compareMode.value ? (checkout.value?.compare?.merge_base_hash ?? "") : "",
);
const { data: baseGraph, isLoading: isLoadingBaseGraph } = usePackageGraph(
  props.subdomain,
  baseGraphHash,
);
const isLoadingPackageMap = computed(
  () =>
    isLoadingHeadGraph.value ||
    (!!baseGraphHash.value && isLoadingBaseGraph.value),
);
/** Always offered outside compare mode; in compare mode only when the graph changed. */
const showPackageMapButton = computed(() => {
  if (!compareMode.value) return true;
  const head = headGraph.value?.package_graph;
  const base = baseGraph.value?.package_graph;
  if (!head || !base || baseGraphHash.value === checkout.value?.hash)
    return false;
  return mergePackageGraphs(head, base).hasChanges;
});

const selectPackage = (name: string) => {
  replaceQuery({
    package: name,
    tab: undefined,
    file: undefined,
    dir: undefined,
  });
};

const onDocNavigatePackage = (package_name: string, docPath: string) => {
  replaceQuery({
    package: package_name,
    tab: "docs",
    file: undefined,
    dir: undefined,
  });
  requestAnimationFrame(() => {
    docsPane.value?.openDoc(docPath);
  });
};

/** Commit the page last asked to scan (HEAD or the fork point). */
const scanTarget = ref<string | null>(null);

const scanThisCommit = () => {
  if (!checkout.value) return;
  scanTarget.value = checkout.value.hash;
  scan({ commit_hash: checkout.value.hash });
};

const scanForkPoint = () => {
  const hash = checkout.value?.compare?.merge_base_hash;
  if (!hash) return;
  scanTarget.value = hash;
  scan({ commit_hash: hash });
};

// Arriving via a workflow run's "Reflection" button, there's no reason to
// make the person hunt for (and click) two separate "Scan" buttons before
// they can see anything — scan HEAD first, then (once that refetch lands
// and `checkout.value` updates, re-running this effect) the fork point,
// same two calls "Scan this commit"/"Scan fork point" already make
// manually. Ordinary Checkout browsing is untouched — scanning stays an
// explicit action there.
//
// Each side is attempted at most once (`attemptedHeadScan`/
// `attemptedForkScan`): a scan can fail for real (a bad ref, a git error),
// and without this guard a failed attempt would look identical to "just
// hasn't happened yet" — `analyzed` still false, `isScanning` back to
// false once it settles — and this effect would retry it forever.
const attemptedHeadScan = ref(false);
const attemptedForkScan = ref(false);
watchEffect(() => {
  if (!isReflectionSheet.value || isScanning.value) return;
  const c = checkout.value;
  if (!c) return;
  if (!c.analyzed) {
    if (attemptedHeadScan.value) return;
    attemptedHeadScan.value = true;
    scanThisCommit();
  } else if (compareMode.value && c.compare && !c.compare.merge_base_analyzed) {
    if (attemptedForkScan.value) return;
    attemptedForkScan.value = true;
    scanForkPoint();
  }
});

const toggleCompare = (on: unknown) => {
  if (!on) {
    replaceQuery({ compare: undefined });
    return;
  }
  const ref =
    compare_ref.value ||
    checkout.value?.compare?.against_ref ||
    checkout.value?.compare_candidates?.[0] ||
    "main";
  replaceQuery({ compare: ref });
};

const setCompareRef = (value: unknown) => {
  if (typeof value === "string" && value) {
    replaceQuery({ compare: value });
  }
};

const shortHash = (hash: string) => hash.slice(0, 10);
const firstLine = (message: string) => message.split("\n")[0] ?? message;
const formatDateTime = (dateTimeString: string): string => {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(dateTimeString));
  } catch {
    return dateTimeString;
  }
};
</script>

<style scoped>
.checkout-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
/* Covers the whole viewport (app bar included) rather than just the
   in-flow page area, and plays a one-time slide-up-from-bottom animation
   on mount — a plain CSS `animation` rather than a Vue <Transition> (which
   would need App.vue's own router-view restructured to key on this) —
   good enough for "coming in"; closing is an ordinary back-navigation
   with no matching exit animation. */
.checkout-page--reflection-sheet {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgb(var(--v-theme-surface));
  animation: reflection-sheet-slide-up 0.25s ease-out;
}
@keyframes reflection-sheet-slide-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
.reflection-banner {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background: rgba(var(--v-theme-primary), 0.08);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  font-size: 0.85rem;
}
.reflection-banner__text {
  font-weight: 500;
}
.checkout-progress {
  flex: 0 0 auto;
}
.checkout-strip {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
  padding: 0.35rem 0.75rem;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  font-size: 0.75rem;
  min-width: 0;
}
.checkout-strip__compare {
  flex: 0 0 auto;
  margin: 0;
}
.checkout-strip__ref {
  flex: 0 0 9rem;
}
.checkout-strip__hash {
  flex: 0 0 auto;
  font-size: 0.75rem;
}
.checkout-strip__msg {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(var(--v-theme-on-surface), 0.85);
}
.checkout-strip__date {
  flex: 0 0 auto;
  color: rgba(var(--v-theme-on-surface), 0.5);
  white-space: nowrap;
}
.checkout-strip__chip {
  flex: 0 0 auto;
}
.checkout-unscanned {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem 1.5rem;
  text-align: center;
}
.checkout-unscanned__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}
.checkout-unscanned__body {
  margin: 0 0 0.5rem;
  max-width: 28rem;
  font-size: 0.9rem;
  line-height: 1.45;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.checkout-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}
.checkout-col {
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  overflow: auto;
}
.checkout-col--packages {
  padding: 0.4rem 0.35rem;
}
.checkout-col--package {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.pkg-head {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.55rem;
  padding: 0.45rem 0.75rem 0.25rem;
  min-width: 0;
}
.pkg-head__name {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.85rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: min(28rem, 55vw);
}
.pkg-head__delta {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.pkg-head__meta {
  font-size: 0.7rem;
  color: rgba(var(--v-theme-on-surface), 0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pkg-desc {
  flex: 0 0 auto;
  margin: 0;
  padding: 0 0.75rem 0.35rem;
  font-size: 0.75rem;
  line-height: 1.35;
  color: rgba(var(--v-theme-on-surface), 0.65);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pkg-tabs {
  flex: 0 0 auto;
  padding: 0 0.35rem;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
.pkg-pane {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding: 0.5rem 0.5rem 0.75rem;
}
.pkg-pane > * {
  height: 100%;
  min-height: 0;
}
</style>
