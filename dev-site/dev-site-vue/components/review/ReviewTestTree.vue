<template>
  <ul class="review-test-tree" :class="{ 'review-test-tree--nested': nested }">
    <li v-for="(n, i) in nodes" :key="`${i}:${n.label}`">
      <div v-if="n.test" class="review-test-tree__test" :class="`review-test-tree__test--${n.test.change}`" :title="n.test.line ? `line ${n.test.line}` : undefined">
        <span class="review-test-tree__sign">{{ SIGNS[n.test.change] }}</span>{{ n.label }}
      </div>
      <template v-else>
        <div class="review-test-tree__suite">{{ n.label }}</div>
        <ReviewTestTree :nodes="n.children" nested />
      </template>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { TestTreeNode } from "../../review-files.ts";

/**
 * A test file's spec as a tree of `describe` titles and tests, each test
 * marked added (+), removed (−) or unchanged, titles in full: the quick way
 * to read what the file says the code does.
 */
defineProps<{ nodes: TestTreeNode[]; nested?: boolean }>();
const SIGNS = { added: "+", removed: "−", unchanged: "·" } as const;
</script>

<style scoped>
.review-test-tree {
  list-style: none;
  margin: 0;
  padding: 2px 0 4px 8px;
  font-size: 0.82rem;
  line-height: 1.5;
}
.review-test-tree--nested {
  padding: 0 0 0 14px;
  border-left: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  margin-left: 4px;
}
.review-test-tree__suite {
  font-weight: 600;
}
.review-test-tree__sign {
  display: inline-block;
  width: 1.2em;
  flex-shrink: 0;
}
.review-test-tree__test {
  display: flex;
}
.review-test-tree__test--added {
  color: rgb(var(--v-theme-success));
}
.review-test-tree__test--removed {
  color: rgb(var(--v-theme-error));
  text-decoration: line-through;
}
.review-test-tree__test--unchanged {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
