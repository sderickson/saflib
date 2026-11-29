// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { JobsAddJobWorkflowDefinition } from "./add-job.ts";
import { JobsInitWorkflowDefinition } from "./init.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  JobsAddJobWorkflowDefinition,
  JobsInitWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  JobsAddJobWorkflowDefinition,
  JobsInitWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
