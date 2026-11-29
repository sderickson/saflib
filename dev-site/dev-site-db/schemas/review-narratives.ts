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
