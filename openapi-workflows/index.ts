import { OpenapiInitWorkflowDefinition } from "./init.ts";
import { OpenApiRouteWorkflowDefinition } from "./add-route.ts";
import { OpenApiSchemaWorkflowDefinition } from "./add-schema.ts";
import { AddEventWorkflowDefinition } from "./add-event.ts";
import { InitObjectsWorkflowDefinition } from "./init-objects.ts";
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  OpenapiInitWorkflowDefinition,
  OpenApiRouteWorkflowDefinition,
  OpenApiSchemaWorkflowDefinition,
  AddEventWorkflowDefinition,
  InitObjectsWorkflowDefinition,
];

export {
  OpenapiInitWorkflowDefinition,
  OpenApiRouteWorkflowDefinition,
  OpenApiSchemaWorkflowDefinition,
  AddEventWorkflowDefinition,
  InitObjectsWorkflowDefinition,
};
export default workflows;
