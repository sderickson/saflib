<template>
  <div class="review-item" :class="{ 'review-item--open': open, 'review-item--child': child }" :data-item-id="item.id">
    <button type="button" class="review-item__head" aria-haspopup="dialog" data-test="open-item" @click="open = true">
      <v-icon icon="mdi-arrow-expand" size="14" class="review-item__chevron" />
      <ChangeChip :change="item.change === 'changed' ? 'modified' : item.change" />
      <span class="review-item__kind">{{ kindLabel }}</span>
      <span class="review-item__name">{{ displayName }}</span>
      <span v-if="showTitle" class="review-item__title">{{ side.title }}</span>
      <span v-if="item.changed.length" class="review-item__changed">{{ item.changed.join(", ") }}</span>
      <span v-if="item.moved_from" class="review-item__moved">from {{ item.moved_from }}</span>
      <span v-if="item.moved_to" class="review-item__moved">to {{ item.moved_to }}</span>
      <v-icon v-if="item.violation" icon="mdi-alert" color="error" size="16" :title="item.violation" />
      <span v-if="item.doc_findings?.length" class="review-item__not-base" :title="item.doc_findings.join('\n')">docs</span>
      <span
        v-if="item.used_by?.unused_outside"
        class="review-item__not-base"
        title="Public, but nothing outside its package imports it: stop exporting it (move it under internal/), or use it"
      >internal only</span>
      <span v-else-if="notInBase" class="review-item__not-base" title="Public, but nothing in the template (base) uses it">not used by base</span>
      <span v-if="testDelta" class="review-item__tests" :title="'Tests covering it'">{{ testDelta }}</span>
      <span v-if="relatedDocCount" class="review-item__tests" title="Docs about it that changed: its reference page, and passages that mention it">
        docs {{ relatedDocCount }}
      </span>
      <span class="review-item__where">{{ where }}</span>
    </button>

    <v-dialog v-model="open" fullscreen scrollable transition="fade-transition">
      <v-card data-test="item-dialog">
        <v-toolbar density="compact" color="surface" class="review-item__dialog-bar">
          <ChangeChip :change="item.change === 'changed' ? 'modified' : item.change" class="ms-4" />
          <span class="review-item__kind ms-3">{{ kindLabel }}</span>
          <span class="review-item__dialog-name">{{ item.name }}</span>
          <span class="text-caption text-medium-emphasis ms-3">{{ location }}</span>
          <v-spacer />
          <v-btn
            size="small"
            variant="text"
            :prepend-icon="copied ? 'mdi-check' : 'mdi-link-variant'"
            :title="item.id"
            @click="copyId"
          >
            {{ copied ? "Copied" : "Copy id" }}
          </v-btn>
          <v-btn icon="mdi-close" variant="text" aria-label="Close" data-test="close-item" class="ms-2" @click="open = false" />
        </v-toolbar>
        <v-card-text class="review-item__body">
      <p v-if="showTitle" class="review-item__code review-item__signature">{{ side.title }}</p>
      <p v-if="item.violation" class="review-item__violation">{{ item.violation }}</p>
      <ul v-if="item.doc_findings?.length" class="review-item__findings">
        <li v-for="f in item.doc_findings" :key="f">{{ f }}</li>
      </ul>

      <div v-if="docBefore || docAfter" class="review-item__block">
        <div class="review-item__label">Doc</div>
        <ReviewTextDiff v-if="docChanged" :before="docBefore" :after="docAfter" />
        <p v-else class="review-item__doc">{{ docAfter || docBefore }}</p>
      </div>

      <div v-if="item.kind === 'doc'" class="review-item__block">
        <div class="review-item__label">
          Markdown
          <v-btn size="x-small" variant="text" class="ms-2" @click="rendered = !rendered">{{ rendered ? "Show changes" : "Show rendered" }}</v-btn>
        </div>
        <div v-if="rendered" class="review-item__rendered"><ReviewMarkdown :source="item.after?.body ?? item.before?.body ?? ''" /></div>
        <ReviewTextDiff v-else :before="item.before?.body ?? ''" :after="item.after?.body ?? ''" />
      </div>
      <div v-else-if="contractBefore || contractAfter" class="review-item__block">
        <div class="review-item__label">{{ contractLabel }}</div>
        <ReviewTextDiff
          v-if="item.change === 'changed' || item.change === 'moved'"
          :before="contractBefore"
          :after="contractAfter"
        />
        <pre v-else class="review-item__code">{{ contractAfter || contractBefore }}</pre>
      </div>

      <div v-if="item.kind === 'export'" class="review-item__block review-item__exposure">
        <div class="review-item__label">Exposure</div>
        <span v-for="(part, i) in exposure" :key="i">
          <span v-if="i" class="text-medium-emphasis"> → </span>
          <template v-if="part.length">public via <code v-for="(e, j) in part" :key="e">{{ j ? ", " : "" }}{{ e }}</code></template>
          <template v-else>internal</template>
        </span>
      </div>

      <div v-for="r in related?.refs ?? []" :key="r.id" class="review-item__block" data-test="item-reference">
        <div class="review-item__label">
          Reference <code class="review-item__doc-path">{{ r.name }}</code>
          <v-btn size="x-small" variant="text" class="ms-2" @click="toggleRendered(r.id)">
            {{ renderedRefs.has(r.id) ? "Show changes" : "Show rendered" }}
          </v-btn>
        </div>
        <div v-if="renderedRefs.has(r.id)" class="review-item__rendered"><ReviewMarkdown :source="r.after?.body ?? r.before?.body ?? ''" /></div>
        <ReviewTextDiff v-else :before="r.before?.body ?? ''" :after="r.after?.body ?? ''" compact />
      </div>

      <div v-if="mentionPassages.length" class="review-item__block" data-test="item-doc-mentions">
        <div class="review-item__label">In the docs</div>
        <div v-for="m in mentionPassages" :key="m.doc.id" class="review-item__mention">
          <code class="review-item__doc-path">{{ m.doc.name }}</code>
          <ReviewTextDiff :before="m.doc.before?.body ?? ''" :after="m.doc.after?.body ?? ''" :anchor="symbolKey" compact />
        </div>
      </div>

      <div v-if="related?.tests.length || otherBehaviors.length" class="review-item__block" data-test="item-tests">
        <div class="review-item__label">Tests</div>
        <ReviewItemRow
          v-for="t in related?.tests ?? []"
          :key="t.id"
          :item="t"
          :subdomain="subdomain"
          :base="base"
          :head="head"
          child
        />
        <ul v-if="otherBehaviors.length" class="review-item__behaviors">
          <li v-for="b in otherBehaviors" :key="b.name" :class="`review-item__behavior--${b.change}`">
            <span class="review-item__behavior-sign">{{ b.change === "added" ? "+" : b.change === "removed" ? "−" : "·" }}</span>
            {{ b.name }}
          </li>
        </ul>
      </div>

      <div v-if="item.used_by" class="review-item__block">
        <div class="review-item__label">Used by</div>
        <p v-if="!item.used_by.entries.length && !item.used_by.files" class="review-item__doc text-medium-emphasis">Nothing imports it.</p>
        <template v-else>
          <span v-for="e in item.used_by.entries" :key="e.file_path" class="review-item__use" :title="e.file_path">
            <v-icon :icon="USE_ICONS[e.kind]" size="14" /> {{ e.label }}
          </span>
          <span class="text-caption text-medium-emphasis">
            {{ item.used_by.files }} file{{ item.used_by.files === 1 ? "" : "s" }}{{ item.used_by.in_base ? ", including the template" : "" }}
          </span>
        </template>
      </div>

      <div v-if="changedIn.length" class="review-item__block">
        <div class="review-item__label">Changed in</div>
        <ul class="review-item__commits">
          <li v-for="c in changedIn" :key="c.hash">
            <code>{{ c.hash.slice(0, 8) }}</code> {{ c.subject }}
            <span v-for="b in c.bundles" :key="b.slug" class="review-item__bundle">{{ b.title }}</span>
          </li>
        </ul>
      </div>

      <div v-if="codePath" class="review-item__block">
        <div class="review-item__label">Code</div>
        <ReviewCodeDiff :subdomain="subdomain" :base="base" :head="head" :path="codePath" :focus-line="side.line ?? undefined" wrap />
      </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, reactive, ref, watch, type ComputedRef } from "vue";
import ChangeChip from "../ChangeChip.vue";
import ReviewTextDiff from "./ReviewTextDiff.vue";
import ReviewCodeDiff from "./ReviewCodeDiff.vue";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import {
  COMMIT_CONTEXT_KEY,
  KIND_LABELS,
  contractText,
  focusDiff,
  lineDiff,
  primarySide,
  type CommitContext,
  type ReviewItem,
} from "../../review-format.ts";

/**
 * One review item (a symbol, route, test, doc page…) on a line; opened, it
 * fills the screen with everything about it (doc, contract, exposure, its
 * tests and docs, where it's used, the commits that changed it) and its
 * file's diff, scrolled to it.
 */
const props = defineProps<{
  item: ReviewItem;
  subdomain: string;
  base: string;
  head: string;
  initiallyOpen?: boolean;
  /** Rendered under a parent (a column under its table). */
  child?: boolean;
  /** What's about this symbol: its changed tests, reference page and docs that mention it. */
  related?: { tests: ReviewItem[]; refs: ReviewItem[]; mentions: ReviewItem[] };
}>();
/** The name docs use for it (`BuildChip` for `BuildChip.vue`). */
const symbolKey = computed(() => props.item.name.replace(/\.vue$/, "").split(" (")[0]!.trim());
/** Docs whose changes mention it (shown whole, scrolled to the mention). */
const mentionPassages = computed(() =>
  (props.related?.mentions ?? [])
    .map((doc) => ({ doc }))
    .filter(({ doc }) => focusDiff(lineDiff(doc.before?.body ?? "", doc.after?.body ?? ""), symbolKey.value).length > 0),
);
const relatedDocCount = computed(() => (props.related?.refs.length ?? 0) + mentionPassages.value.length);
/** Unchanged tests (no item of their own) still covering it, by name. */
const otherBehaviors = computed(() => {
  const shown = new Set((props.related?.tests ?? []).map((t) => t.name));
  return (props.item.behaviors ?? []).filter((b) => !shown.has(b.name));
});
const renderedRefs = reactive(new Set<string>());
const toggleRendered = (id: string) => (renderedRefs.has(id) ? renderedRefs.delete(id) : renderedRefs.add(id));
/** Under their parent, a component's members drop the component name ("prop repos"). */
const displayName = computed(() => (props.child && props.item.name.includes(" › ") ? props.item.name.split(" › ").pop()! : props.item.name));

const open = ref(!!props.initiallyOpen);
watch(
  () => props.initiallyOpen,
  (v) => {
    if (v) open.value = true;
  },
);
/** Doc pages: the diff by default; the rendered page on request. */
const rendered = ref(false);
const USE_ICONS = { page: "mdi-file-document-outline", route: "mdi-api", job: "mdi-play", cli: "mdi-console" } as const;
/**
 * Public saflib code (outside base) that the template never reaches and no
 * page, route, job or CLI uses: missing from base, or speculative. Code a
 * dev tool's command uses is used, though base never runs it.
 */
const notInBase = computed(
  () =>
    props.item.used_by &&
    props.item.used_by.package_used_by_base &&
    !props.item.used_by.in_base &&
    !props.item.used_by.entries.length &&
    props.item.section === "interface" &&
    props.item.change !== "removed" &&
    !(props.item.after?.file_path ?? "").startsWith("base/"),
);
const commitContext = inject<ComputedRef<CommitContext> | null>(COMMIT_CONTEXT_KEY, null);
/** The branch commits that changed this item, with the bundles that claim each. */
const changedIn = computed(() =>
  (props.item.commits ?? []).map((hash) => ({
    hash,
    subject: commitContext?.value.commits.get(hash)?.subject ?? "",
    bundles: commitContext?.value.bundlesByCommit.get(hash) ?? [],
  })),
);
const copied = ref(false);

const side = computed(() => primarySide(props.item));
const kindLabel = computed(() => {
  const k = side.value.kind;
  if (props.item.kind === "export" && k) return k;
  return KIND_LABELS[props.item.kind];
});
const showTitle = computed(() => {
  const t = side.value.title;
  return !!t && t !== props.item.name && props.item.kind !== "test" && props.item.kind !== "migration";
});
const docBefore = computed(() => props.item.before?.doc ?? "");
const docAfter = computed(() => props.item.after?.doc ?? "");
const docChanged = computed(() => props.item.change === "changed" && props.item.changed.includes("doc"));
const contractBefore = computed(() => contractText(props.item.before));
const contractAfter = computed(() => contractText(props.item.after));
const contractLabel = computed(() =>
  props.item.kind === "migration" ? "SQL" : props.item.kind === "route" || props.item.kind === "schema" ? "Spec" : "Contract",
);

/** Entry points before → after when visibility changed, else the current ones. Empty means internal. */
const exposure = computed<string[][]>(() => {
  const b = props.item.before?.entry_points ?? [];
  const a = props.item.after?.entry_points ?? [];
  if (props.item.change === "changed" && props.item.changed.includes("visibility")) return [b, a];
  return [props.item.after ? a : b];
});

const testDelta = computed(() => {
  const bs = props.item.behaviors ?? [];
  const add = bs.filter((b) => b.change === "added").length;
  const rem = bs.filter((b) => b.change === "removed").length;
  const total = bs.filter((b) => b.change !== "removed").length;
  if (!bs.length) return "";
  return `${total} test${total === 1 ? "" : "s"}${add ? ` +${add}` : ""}${rem ? ` −${rem}` : ""}`;
});

const codePath = computed(() => props.item.after?.file_path ?? props.item.before?.file_path ?? null);
const where = computed(() => {
  const p = codePath.value;
  if (!p) return "";
  return p.split("/").slice(-2).join("/");
});
const location = computed(() => {
  const s = side.value;
  if (!s.file_path) return "";
  return s.line ? `${s.file_path}:${s.line}` : s.file_path;
});

async function copyId() {
  await navigator.clipboard.writeText(props.item.id);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}
</script>

<style scoped>
.review-item {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-item__doc-path {
  font-size: 0.75rem;
  margin-left: 4px;
  text-transform: none;
}
.review-item__mention + .review-item__mention {
  margin-top: 8px;
}
.review-item--child .review-item__head {
  padding-left: 32px;
}
.review-item__head {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  background: none;
  border: none;
  text-align: left;
  font: inherit;
  cursor: pointer;
  min-width: 0;
}
.review-item__head:hover {
  background: rgba(var(--v-theme-on-surface), 0.03);
}
.review-item__chevron {
  flex-shrink: 0;
  opacity: 0.6;
}
.review-item__kind {
  flex-shrink: 0;
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  min-width: 64px;
}
.review-item__name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
  font-weight: 600;
  flex-shrink: 0;
  max-width: 40%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.review-item__title {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  flex: 1 1 auto;
}
.review-item__changed,
.review-item__moved,
.review-item__tests {
  flex-shrink: 0;
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-item__where {
  margin-left: auto;
  flex-shrink: 0;
  font-size: 0.72rem;
  color: rgba(var(--v-theme-on-surface), 0.45);
}
.review-item__body {
  max-width: 1600px;
  width: 100%;
  margin: 0 auto;
}
.review-item__dialog-bar {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.review-item__dialog-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85rem;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.review-item__signature {
  max-height: none;
}
.review-item__block {
  margin-top: 8px;
}
.review-item__label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin-bottom: 2px;
}
.review-item__doc {
  margin: 0;
  white-space: pre-wrap;
  font-size: 0.85rem;
}
.review-item__code {
  margin: 0;
  padding: 6px 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
  background: rgba(var(--v-theme-on-surface), 0.03);
  border-radius: 6px;
  max-height: 60vh;
  overflow: auto;
}
.review-item__exposure {
  font-size: 0.82rem;
}
.review-item__behaviors {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.82rem;
}
.review-item__behavior-sign {
  display: inline-block;
  width: 1.2em;
}
.review-item__behavior--added {
  color: rgb(var(--v-theme-success));
}
.review-item__behavior--removed {
  color: rgb(var(--v-theme-error));
  text-decoration: line-through;
}
.review-item__behavior--unchanged {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.review-item__findings {
  margin: 4px 0 0 18px;
  font-size: 0.82rem;
  color: rgb(var(--v-theme-warning));
}
.review-item__rendered {
  padding: 8px 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
  max-height: 60vh;
  overflow: auto;
}
.review-item__not-base {
  flex-shrink: 0;
  font-size: 0.7rem;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(var(--v-theme-warning), 0.15);
}
.review-item__use {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin: 0 10px 2px 0;
  font-size: 0.8rem;
}
.review-item__commits {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.82rem;
}
.review-item__bundle {
  margin-left: 6px;
  font-size: 0.7rem;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(var(--v-theme-primary), 0.1);
}
.review-item__violation {
  margin: 4px 0 0;
  color: rgb(var(--v-theme-error));
  font-size: 0.82rem;
}
</style>
