// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { CronAddJobWorkflowDefinition } from "./add-job.ts";
import { CronInitWorkflowDefinition } from "./init.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  CronAddJobWorkflowDefinition,
  CronInitWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  CronAddJobWorkflowDefinition,
  CronInitWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
