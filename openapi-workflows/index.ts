// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { OpenapiInitWorkflowDefinition } from "./init.ts";
import { OpenApiRouteWorkflowDefinition } from "./add-route.ts";
import { OpenApiSchemaWorkflowDefinition } from "./add-schema.ts";
import { AddEventWorkflowDefinition } from "./add-event.ts";
import { InitObjectsWorkflowDefinition } from "./init-objects.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  OpenapiInitWorkflowDefinition,
  OpenApiRouteWorkflowDefinition,
  OpenApiSchemaWorkflowDefinition,
  AddEventWorkflowDefinition,
  InitObjectsWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  OpenapiInitWorkflowDefinition,
  OpenApiRouteWorkflowDefinition,
  OpenApiSchemaWorkflowDefinition,
  AddEventWorkflowDefinition,
  InitObjectsWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
