// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { AddCallWorkflowDefinition } from "./add-call.ts";
import { InitIntegrationWorkflowDefinition } from "./init-integration.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  InitIntegrationWorkflowDefinition,
  AddCallWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  AddCallWorkflowDefinition,
  InitIntegrationWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
