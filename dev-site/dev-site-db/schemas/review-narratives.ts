import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";

export const reviewBundleKinds = ["feature", "fix", "refactor", "chore"] as const;
export type ReviewBundleKind = (typeof reviewBundleKinds)[number];

/** A group of commits with one purpose: a feature, a fix, a refactoring or upkeep. */
export interface ReviewBundle {
  /** Stable id within the branch, e.g. `backups`. */
  slug: string;
  kind: ReviewBundleKind;
  title: string;
  /** Markdown: what it does and why, in the context of the branch. */
  summary: string;
  /** Full commit hashes, oldest first. */
  commits: string[];
  /** Questions for the reviewer (absent in narratives saved before questions existed). */
  questions?: ReviewQuestionDefinition[];
}

/** A choice in a multiple-choice question. */
export interface ReviewQuestionOption {
  /** Stable id within the question. */
  id: string;
  label: string;
  /** The state the branch is in now (exactly one option per question). */
  current: boolean;
}

/**
 * A question the author poses in a bundle. Multiple choice when it has
 * options, one of them current, so the summary describes things as they
 * are; free-form when it has none.
 */
export interface ReviewQuestionDefinition {
  /** Stable id within the bundle. */
  id: string;
  prompt: string;
  /** Markdown context; empty when there's none. */
  context: string;
  options: ReviewQuestionOption[];
  /** For a free-form question, how things are now once settled; null until then. */
  current_text: string | null;
}

export interface ReviewNarrativeDocument {
  title: string;
  /** Markdown: the branch's purpose and how the bundles serve it (the PR description). */
  overview: string;
  bundles: ReviewBundle[];
}

/**
 * The author's account of a branch for review: an overview and bundles of
 * commits. One per branch; replaced as a whole when updated.
 */
export interface ReviewNarrativeEntity {
  branch: string;
  base: string;
  document: ReviewNarrativeDocument;
  updated_at: Date;
}

export const reviewNarrativesTable = sqliteTable("review_narratives", {
  branch: text("branch").primaryKey(),
  base: text("base").notNull(),
  document: text("document_json", { mode: "json" }).$type<ReviewNarrativeDocument>().notNull(),
  updated_at: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export type ReviewNarrativeEntityTest = Expect<Equal<ReviewNarrativeEntity, typeof reviewNarrativesTable.$inferSelect>>;
