// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { ExpressInitWorkflowDefinition } from "./init.ts";
import { AddHandlerWorkflowDefinition } from "./add-handler.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  ExpressInitWorkflowDefinition,
  AddHandlerWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  ExpressInitWorkflowDefinition,
  AddHandlerWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
