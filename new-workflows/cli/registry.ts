import type { WorkflowPackage } from "./types.ts";
import {
  HelloWorkflowDefinition,
  type WorkflowDefinition,
} from "@saflib/new-workflows";
import commanderWorkflows from "@saflib/commander-workflows";
import cronHttpWorkflows from "@saflib/cron-http-workflows";
import drizzleWorkflows from "@saflib/drizzle-workflows";
import emailServiceWorkflows from "@saflib/email-service-workflows";
import envWorkflows from "@saflib/env-workflows";
import expressWorkflows from "@saflib/express-workflows";
import integrationsWorkflows from "@saflib/integrations-workflows";
import jobsHttpWorkflows from "@saflib/jobs-http-workflows";
import monorepoWorkflows from "@saflib/monorepo-workflows";
import openapiWorkflows from "@saflib/openapi-workflows";
import processesWorkflows from "@saflib/processes-workflows";
import productWorkflows from "@saflib/product-workflows";
import sdkWorkflows from "@saflib/sdk-workflows";
import serviceWorkflows from "@saflib/service-workflows";
import sentryNodeWorkflows from "@saflib/vendors-sentry-node-workflows";
import vueWorkflows from "@saflib/vue-workflows";
import workflowsWorkflows from "@saflib/workflows-workflows";

/**
 * Every saflib workflow, grouped by the `*-workflows` package that defines
 * it (each package's default export). `saf-workflow list` uses the grouping
 * to show only the current package's workflows.
 */
export const registryPackages: WorkflowPackage[] = [
  { packageName: "@saflib/new-workflows", workflows: [HelloWorkflowDefinition] },
  { packageName: "@saflib/commander-workflows", workflows: commanderWorkflows },
  { packageName: "@saflib/cron-http-workflows", workflows: cronHttpWorkflows },
  { packageName: "@saflib/drizzle-workflows", workflows: drizzleWorkflows },
  { packageName: "@saflib/email-service-workflows", workflows: emailServiceWorkflows },
  { packageName: "@saflib/env-workflows", workflows: envWorkflows },
  { packageName: "@saflib/express-workflows", workflows: expressWorkflows },
  { packageName: "@saflib/integrations-workflows", workflows: integrationsWorkflows },
  { packageName: "@saflib/jobs-http-workflows", workflows: jobsHttpWorkflows },
  { packageName: "@saflib/monorepo-workflows", workflows: monorepoWorkflows },
  { packageName: "@saflib/openapi-workflows", workflows: openapiWorkflows },
  { packageName: "@saflib/processes-workflows", workflows: processesWorkflows },
  { packageName: "@saflib/product-workflows", workflows: productWorkflows },
  { packageName: "@saflib/sdk-workflows", workflows: sdkWorkflows },
  { packageName: "@saflib/service-workflows", workflows: serviceWorkflows },
  { packageName: "@saflib/vendors-sentry-node-workflows", workflows: sentryNodeWorkflows },
  { packageName: "@saflib/vue-workflows", workflows: vueWorkflows },
  { packageName: "@saflib/workflows-workflows", workflows: workflowsWorkflows },
];

/**
 * Every saflib workflow in one list: what the CLI and the dev site serve, so
 * a workflow added to its package's default export shows up in both.
 */
export const registry: WorkflowDefinition<any, any>[] = registryPackages.flatMap(
  (entry) => entry.workflows,
);
