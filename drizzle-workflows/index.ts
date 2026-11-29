// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { DrizzleInitWorkflowDefinition } from "./init.ts";
import { AddDrizzleQueryWorkflowDefinition } from "./add-query.ts";
import { UpdateSchemaWorkflowDefinition } from "./update-schema.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  DrizzleInitWorkflowDefinition,
  AddDrizzleQueryWorkflowDefinition,
  UpdateSchemaWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  DrizzleInitWorkflowDefinition,
  AddDrizzleQueryWorkflowDefinition,
  UpdateSchemaWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
