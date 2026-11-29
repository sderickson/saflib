// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { ServiceAddStoreWorkflowDefinition } from "./add-store.ts";
import { InitCommonWorkflowDefinition } from "./init-common.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  ServiceAddStoreWorkflowDefinition,
  InitCommonWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  ServiceAddStoreWorkflowDefinition,
  InitCommonWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
