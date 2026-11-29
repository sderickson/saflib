// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { SdkInitWorkflowDefinition } from "./init.ts";
import { AddComponentWorkflowDefinition } from "./add-component.ts";
import { AddSdkMutationWorkflowDefinition } from "./add-mutation.ts";
import { AddSdkQueryWorkflowDefinition } from "./add-query.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  SdkInitWorkflowDefinition,
  AddComponentWorkflowDefinition,
  AddSdkMutationWorkflowDefinition,
  AddSdkQueryWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  SdkInitWorkflowDefinition,
  AddComponentWorkflowDefinition,
  AddSdkMutationWorkflowDefinition,
  AddSdkQueryWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
