<template>
  <div class="review-package">
    <div class="review-package__head">
      <v-btn variant="text" size="small" prepend-icon="mdi-arrow-left" @click="emit('back')">All packages</v-btn>
      <div class="review-package__title">
        <h2>{{ packageName }}</h2>
        <ChangeChip v-if="row" :change="row.change === 'changed' ? 'modified' : row.change" />
        <span v-if="row" class="text-caption text-medium-emphasis">{{ row.kind }} · {{ row.directory }}</span>
      </div>
      <p v-if="row?.description" class="review-package__desc">{{ row.description }}</p>
      <ul v-if="packageDocFindings.length" class="review-package__doc-findings" data-test="package-doc-findings">
        <li v-for="f in packageDocFindings" :key="f">{{ f }}</li>
      </ul>
      <div class="review-package__links">
        <router-link :to="checkoutLink">Internals in Checkout</router-link>
        <span v-if="row" class="text-caption text-medium-emphasis">
          {{ row.files.changed }} files · +{{ row.files.added_lines }} −{{ row.files.removed_lines }}
        </span>
      </div>
    </div>

    <v-progress-linear v-if="query.isPending.value" indeterminate />
    <v-alert v-else-if="query.isError.value" type="error" variant="tonal" density="compact">
      {{ query.error.value?.message }}
    </v-alert>

    <template v-else-if="data">
      <section v-for="s in sections" :key="s.section" class="review-section" :data-section="s.section">
        <button type="button" class="review-section__head" @click="toggle(s.section)">
          <v-icon :icon="isOpen(s.section) ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="18" />
          <h3>{{ SECTION_LABELS[s.section] }}</h3>
          <ReviewCounts :counts="s.counts" />
          <span v-if="s.section === 'internals'" class="text-caption text-medium-emphasis">
            exported from files, but not through the package's entry points
          </span>
        </button>
        <div v-if="isOpen(s.section)" class="review-section__body">
          <div v-for="g in s.groups" :key="g.change" class="review-group">
            <div class="review-group__label">{{ g.label }} ({{ g.count }})</div>
            <template v-for="row in g.rows" :key="row.key">
              <button
                v-if="row.heading && row.expand"
                type="button"
                class="review-group__heading review-group__heading--toggle"
                @click="toggleExpand(row.expand)"
              >
                <v-icon :icon="expanded.has(row.expand) ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="14" />
                {{ row.heading }}
              </button>
              <div v-else-if="row.heading" class="review-group__heading">{{ row.heading }}</div>
              <ReviewItemRow
                v-if="row.item"
                :item="row.item"
                :subdomain="subdomain"
                :base="base"
                :head="head"
                :child="row.child"
                :related="relatedOf(row.item)"
                :initially-open="row.item.id === focusItem || row.item.id === focusOwner"
              />
            </template>
          </div>
        </div>
      </section>

      <section class="review-section" data-section="files">
        <button type="button" class="review-section__head" @click="toggle('files')">
          <v-icon :icon="isOpen('files') ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="18" />
          <h3>Files</h3>
          <span class="text-caption text-medium-emphasis">{{ data.files.length }}</span>
        </button>
        <div v-if="isOpen('files')" class="review-section__body">
          <div v-for="f in data.files" :key="f.path" class="review-file">
            <button type="button" class="review-file__head" @click="toggleFile(f.path)">
              <v-icon :icon="openFiles.has(f.path) ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="16" />
              <ChangeChip :change="fileChange(f.status)" />
              <code class="review-file__path" :class="{ 'review-file__path--generated': f.generated }">{{ f.path }}</code>
              <span v-if="f.old_path" class="text-caption text-medium-emphasis">from {{ f.old_path }}</span>
              <span v-if="f.generated" class="text-caption text-medium-emphasis">generated</span>
              <span class="review-file__lines">
                <span class="text-success">+{{ f.added_lines ?? "?" }}</span>
                <span class="text-error">−{{ f.removed_lines ?? "?" }}</span>
              </span>
            </button>
            <ReviewCodeDiff v-if="openFiles.has(f.path)" :subdomain="subdomain" :base="base" :head="head" :path="f.path" />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, watch } from "vue";
import ChangeChip from "../ChangeChip.vue";
import ReviewCounts from "./ReviewCounts.vue";
import ReviewItemRow from "./ReviewItemRow.vue";
import ReviewCodeDiff from "./ReviewCodeDiff.vue";
import { useBranchReviewPackage } from "../../requests/queries.ts";
import {
  CHANGE_ORDER,
  SECTION_LABELS,
  SECTION_ORDER,
  type ReviewChangeCounts,
  type ReviewItem,
  type ReviewPackage,
  type ReviewSection,
} from "../../review-format.ts";

const props = defineProps<{
  subdomain: string;
  /** Refs as typed (for links) and commit hashes (for queries). */
  baseRef: string;
  headRef: string;
  base: string;
  head: string;
  packageName: string;
  row: ReviewPackage | null;
  focusItem?: string | null;
}>();
const emit = defineEmits<{ back: [] }>();

const query = useBranchReviewPackage(
  props.subdomain,
  () => props.baseRef,
  () => props.headRef,
  () => props.packageName,
);
const data = computed(() => query.data.value?.review_package ?? null);

const CHANGE_LABELS: Record<ReviewItem["change"], string> = {
  added: "Added",
  changed: "Changed",
  moved: "Moved",
  removed: "Removed",
};

interface Row {
  key: string;
  item?: ReviewItem;
  heading?: string;
  /** A heading that expands a collapsed run of rows (key into `expanded`). */
  expand?: string;
  child?: boolean;
}

// Collapsed runs (the generated reference) the reader opened.
const expanded = reactive(new Set<string>());
const toggleExpand = (k: string) => (expanded.has(k) ? expanded.delete(k) : expanded.add(k));

/** Interface items by kind (components first), then name. */
const KIND_ORDER = ["component", "function", "class", "const", "variable", "enum", "interface", "type"];
const kindRank = (i: ReviewItem) => {
  const k = KIND_ORDER.indexOf((i.after ?? i.before)?.kind ?? "");
  return k < 0 ? KIND_ORDER.length : k;
};
const byKindThenName = (a: ReviewItem, b: ReviewItem) =>
  a.section === "interface" || a.section === "internals" ? kindRank(a) - kindRank(b) || a.name.localeCompare(b.name) : 0;

/** Rows for one change group; children (a table's columns, a component's props) sit under their parent. */
function rowsFor(items: ReviewItem[], all: ReviewItem[]): Row[] {
  const rows: Row[] = [];
  const ids = new Set(items.map((i) => i.id));
  const childrenOf = new Map<string, ReviewItem[]>();
  for (const i of items) {
    if (i.parent) childrenOf.set(i.parent, [...(childrenOf.get(i.parent) ?? []), i]);
  }
  // Docs: the package's own written pages, then shared feature docs, then the
  // generated reference, each under its own heading.
  const docGroup = (i: ReviewItem) =>
    i.kind !== "doc" ? 0 : i.id.startsWith("doc:shared:") ? 1 : (i.after ?? i.before)?.kind === "generated" ? 2 : 0;
  items = [0, 1, 2].flatMap((g) => items.filter((i) => docGroup(i) === g).sort(byKindThenName));
  const headed = new Set<string>();
  const generatedCount = items.filter((i) => docGroup(i) === 2).length;
  for (const i of items) {
    if (i.parent) continue;
    const group = docGroup(i);
    const heading = docHeading(i, group);
    // The generated reference is collapsed: one line, expanded on request.
    const expand = group === 2 ? `generated:${i.change}` : undefined;
    if (heading && !headed.has(heading)) {
      headed.add(heading);
      rows.push({
        key: `h:${heading}:${i.id}`,
        heading: expand ? `${heading}: ${generatedCount} page${generatedCount === 1 ? "" : "s"}` : heading,
        expand,
      });
    }
    if (expand && !expanded.has(expand)) continue;
    rows.push({ key: i.id, item: i });
    for (const c of childrenOf.get(i.id) ?? []) rows.push({ key: c.id, item: c, child: true });
  }
  // Children whose parent is in another group (a column added to a changed table, a prop added to a changed component).
  for (const [parentId, kids] of childrenOf) {
    if (ids.has(parentId)) continue;
    const parent = all.find((i) => i.id === parentId);
    const label = parent ? (parent.kind === "table" ? `in table ${parent.name}` : `in ${parent.name}`) : `in ${parentId.split(":").pop()}`;
    rows.push({ key: `h:${parentId}`, heading: label });
    for (const c of kids) rows.push({ key: c.id, item: c, child: true });
  }
  return rows;
}

/** Heading for a doc row: shared feature docs name their folder; the reference is marked generated. */
function docHeading(i: ReviewItem, group: number): string | null {
  if (group === 1) {
    const path = i.name;
    const dir = path.slice(0, path.lastIndexOf("/") + 1);
    return `Shared: ${dir} (feature docs, also shown on the feature's other packages)`;
  }
  if (group === 2) return "Generated reference (saf-docs generate)";
  return i.kind === "doc" ? "This package's docs" : null;
}

// Tests and reference pages about one symbol show inside it, as do the
// passages of written docs that mention it.
const itemsById = computed(() => new Map((data.value?.items ?? []).map((i) => [i.id, i])));
const isCovered = (i: ReviewItem) => !!i.covers && itemsById.value.has(i.covers);
const coveredBy = computed(() => {
  const m = new Map<string, ReviewItem[]>();
  for (const i of data.value?.items ?? []) if (isCovered(i)) m.set(i.covers!, [...(m.get(i.covers!) ?? []), i]);
  return m;
});
function relatedOf(item: ReviewItem) {
  const covered = coveredBy.value.get(item.id) ?? [];
  const mentions = (item.doc_mentions ?? []).map((id) => itemsById.value.get(id)).filter((d): d is ReviewItem => !!d);
  if (!covered.length && !mentions.length) return undefined;
  return { tests: covered.filter((i) => i.kind === "test"), refs: covered.filter((i) => i.kind === "doc"), mentions };
}
/** A focused item shown inside a symbol opens that symbol. */
const focusOwner = computed(() => (props.focusItem ? itemsById.value.get(props.focusItem)?.covers ?? null : null));

const sections = computed(() => {
  const items = (data.value?.items ?? []).filter((i) => !isCovered(i));
  return SECTION_ORDER.map((section) => {
    const inSection = items.filter((i) => i.section === section);
    const counts: ReviewChangeCounts = { added: 0, changed: 0, removed: 0, moved: 0 };
    // A component's props count as part of the component, not as their own changes.
    const isMember = (i: ReviewItem) => !!i.parent && ["prop", "emit", "model", "slot"].includes((i.after ?? i.before)?.kind ?? "");
    for (const i of inSection) if (!isMember(i)) counts[i.change] += 1;
    const groups = CHANGE_ORDER.map((change) => {
      const list = inSection.filter((i) => i.change === change);
      return { change, label: CHANGE_LABELS[change], count: list.filter((i) => !isMember(i)).length, rows: rowsFor(list, items) };
    }).filter((g) => g.rows.length > 0);
    return { section, counts, groups };
  }).filter((s) => s.groups.length > 0);
});

// The overview, interface and data model open by default; the rest on demand.
const open = reactive(new Set<string>(["interface", "data-model", "docs"]));
const isOpen = (s: string) => open.has(s);
const toggle = (s: string) => (open.has(s) ? open.delete(s) : open.add(s));
const openFiles = reactive(new Set<string>());
const toggleFile = (p: string) => (openFiles.has(p) ? openFiles.delete(p) : openFiles.add(p));
const fileChange = (s: string) => (s === "added" ? "added" : s === "removed" ? "removed" : s === "renamed" ? "moved" : "modified");

/** Package-level doc gaps (per-symbol ones show on their items). */
const packageDocFindings = computed(() => props.row?.doc_findings ?? []);

const checkoutLink = computed(() => ({ path: "/checkout", query: { package: props.packageName, compare: props.baseRef } }));

// Open and scroll to a focused item (from the URL).
watch(
  () => [props.focusItem, data.value] as const,
  async ([id, d]) => {
    if (!id || !d) return;
    const found = d.items.find((i) => i.id === id);
    const item = found?.covers ? (d.items.find((i) => i.id === found.covers) ?? found) : found;
    if (!item) return;
    open.add(item.section as ReviewSection);
    await nextTick();
    document.querySelector(`[data-item-id="${CSS.escape(item.id)}"]`)?.scrollIntoView({ block: "center" });
  },
  { immediate: true },
);
</script>

<style scoped>
.review-package__head {
  margin-bottom: 16px;
}
.review-package__title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}
.review-package__title h2 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
}
.review-package__desc {
  margin: 4px 0 0;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-package__doc-findings {
  margin: 6px 0 0 18px;
  font-size: 0.85rem;
  color: rgb(var(--v-theme-warning));
}
.review-package__links {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 6px;
  font-size: 0.85rem;
}
.review-section {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  margin-bottom: 12px;
  background: rgb(var(--v-theme-surface));
}
.review-section__head {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  background: none;
  border: none;
  font: inherit;
  cursor: pointer;
  text-align: left;
}
.review-section__head h3 {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0;
}
.review-section__body {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-group__label {
  padding: 8px 12px 4px;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-group__heading {
  padding: 6px 12px 2px 32px;
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-group__heading--toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding-left: 14px;
  background: none;
  border: none;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
  text-align: left;
}
.review-file {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding: 0 8px;
}
.review-file__head {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 0;
  background: none;
  border: none;
  font: inherit;
  cursor: pointer;
  text-align: left;
}
.review-file__path {
  font-size: 0.8rem;
}
.review-file__path--generated {
  opacity: 0.55;
}
.review-file__lines {
  margin-left: auto;
  display: inline-flex;
  gap: 8px;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}
</style>
