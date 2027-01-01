import * as json from "./dist/openapi.json" with { type: "json" };
import type { paths, operations, components } from "./dist/openapi.d.ts";
import {
  type ExtractRequestBody,
  type ExtractResponseBody,
  castJson,
} from "@saflib/openapi";

/**
 * For validating Express requests and responses.
 */
export const jsonSpec = castJson(json);

export type { paths };

export type Error = components["schemas"]["Error"];
export type Commit = components["schemas"]["Commit"];
export type CommitSummary = components["schemas"]["CommitSummary"];
export type CommitDetail = components["schemas"]["CommitDetail"];
export type CommitDiff = components["schemas"]["CommitDiff"];
export type PackageMetrics = components["schemas"]["PackageMetrics"];
export type ExportEntry = components["schemas"]["ExportEntry"];
export type TestCase = components["schemas"]["TestCase"];
export type CommitRef = components["schemas"]["CommitRef"];
/** One product's row in the table of every product's ops status. */
export type OpsProduct = components["schemas"]["OpsProduct"];
/** A branch's review notes: an overview, and bundles of commits with their questions and comments. */
export type ReviewNarrative = components["schemas"]["ReviewNarrative"];
/** A branch on its way into its main branch. */
export type Landing = components["schemas"]["Landing"];
/** A repository's latest deploy from the dev site. */
export type Deployment = components["schemas"]["Deployment"];
/** Work handed to a Claude agent, on its own branch in its own container. */
export type AgentJob = components["schemas"]["AgentJob"];
/** One line of an agent job's conversation. */
export type AgentJobStage = components["schemas"]["AgentJobStage"];
/** A branch with review notes that isn't an agent job's. */
export type ReviewedBranch = components["schemas"]["ReviewedBranch"];
export type AgentJobEvent = components["schemas"]["AgentJobEvent"];

/** Typed response bodies for TanStack Query / Express handlers. */
export type DevSiteResponseBody = ExtractResponseBody<operations>;
/** Typed request bodies for TanStack Query / Express handlers. */
export type DevSiteRequestBody = ExtractRequestBody<operations>;
