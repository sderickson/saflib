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
 * Every saflib workflow: each `*-workflows` package's default export. The
 * CLI and the dev site both serve this list, so a workflow added to its
 * package's default export shows up in both.
 */
export const registry: WorkflowDefinition<any, any>[] = [
  HelloWorkflowDefinition,
  ...commanderWorkflows,
  ...cronHttpWorkflows,
  ...drizzleWorkflows,
  ...emailServiceWorkflows,
  ...envWorkflows,
  ...expressWorkflows,
  ...integrationsWorkflows,
  ...jobsHttpWorkflows,
  ...monorepoWorkflows,
  ...openapiWorkflows,
  ...processesWorkflows,
  ...productWorkflows,
  ...sdkWorkflows,
  ...serviceWorkflows,
  ...sentryNodeWorkflows,
  ...vueWorkflows,
  ...workflowsWorkflows,
];
